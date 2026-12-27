import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import path from 'path';
import { db } from './src/db/store.ts';
import { 
  QuizAnswersSchema, 
  ContactFormSchema, 
  ComparisonQuerySchema, 
  validateRetailerRedirect,
  SignupSchema,
  LoginSchema,
  ForgotPasswordSchema,
  ResetPasswordSchema,
  ChangePasswordSchema,
  SaveLaptopSchema,
  SaveQuizResultSchema,
  PriceAlertSchema,
  ChatRequestSchema
} from './src/engine/validation.ts';
import { getRecommendations } from './src/engine/scoring.ts';
import { hashPassword, verifyPassword, generateSecureToken } from './src/server/auth.ts';
import { getAffiliateOffersForLaptop, getPrimaryAffiliateOffer, AFFILIATE_PARTNER_CONFIGS, getAmazonAssociateTag, buildAmazonAffiliateUrl } from './src/engine/affiliate.ts';
import { getAllStudentDeals } from './src/engine/deals.ts';
import { generateChatResponse } from './src/server/gemini.ts';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const ADMIN_EMAILS = new Set(
  (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
);

app.set('trust proxy', 1);
app.disable('x-powered-by');

// Security & Parsing Middleware
app.use(express.json({ limit: '64kb' }));
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (IS_PROD) {
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
    );
  }
  next();
});

// Bounded in-memory sliding window rate limiter with periodic expiry cleanup
const MAX_RATE_LIMIT_KEYS = 10000;
const ipRequests = new Map<string, { count: number; resetAt: number }>();

function pruneRateLimits(now: number) {
  for (const [key, record] of ipRequests.entries()) {
    if (now > record.resetAt) {
      ipRequests.delete(key);
    }
  }
  while (ipRequests.size > MAX_RATE_LIMIT_KEYS) {
    const oldestKey = ipRequests.keys().next().value;
    if (oldestKey === undefined) break;
    ipRequests.delete(oldestKey);
  }
}

function rateLimiter(limit: number, windowMs: number, scope: string = 'global') {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || 'anonymous';
    const key = `${scope}:${ip}`;
    const now = Date.now();

    if (ipRequests.size > MAX_RATE_LIMIT_KEYS) {
      pruneRateLimits(now);
    }

    const record = ipRequests.get(key);
    if (!record || now > record.resetAt) {
      ipRequests.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (record.count >= limit) {
      return res.status(429).json({
        error: 'Too many requests. Please wait a moment before trying again.',
        code: 'RATE_LIMITED'
      });
    }

    record.count += 1;
    next();
  };
}

// Global baseline limiter across all API routes
app.use('/api', rateLimiter(180, 60 * 1000, 'api-global'));

// Memoize static student deals catalog for fast repeated reads
let cachedDeals: ReturnType<typeof getAllStudentDeals> | null = null;
function getCachedDeals() {
  if (!cachedDeals) {
    cachedDeals = getAllStudentDeals();
  }
  return cachedDeals;
}

function getSiteOrigin(req: Request): string {
  const configured = process.env.PUBLIC_SITE_URL?.trim();
  if (configured) {
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin;
      }
    } catch {
      // fall through to safe default
    }
  }
  const host = req.get('host');
  if (host && /^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(host)) {
    return `${req.protocol === 'http' && host.startsWith('localhost') ? 'http' : 'https'}://${host}`;
  }
  return 'https://laptop-match-eight.vercel.app';
}

function isAdminUser(email: string): boolean {
  return ADMIN_EMAILS.has(email.toLowerCase().trim());
}

// Authentication Middleware
function authenticateUser(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required. Please log in.', code: 'UNAUTHORIZED' });
  }

  const token = authHeader.substring(7).trim();
  const session = db.getSession(token);
  if (!session) {
    return res.status(401).json({ error: 'Session has expired or is invalid. Please log in again.', code: 'INVALID_SESSION' });
  }

  const user = db.getUserById(session.user_id);
  if (!user) {
    return res.status(401).json({ error: 'User account not found.', code: 'USER_NOT_FOUND' });
  }

  (req as any).user = user;
  (req as any).session = session;
  next();
}


// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

// 1. Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    catalog_count: db.getAllLaptops().length,
    data_status: 'Development data'
  });
});

// 2. Laptops list with optional filtering
app.get('/api/laptops', (req: Request, res: Response) => {
  try {
    let maxBudget: number | undefined;
    if (req.query.budget !== undefined) {
      const rawBudget = String(req.query.budget).trim();
      if (!/^\d+$/.test(rawBudget)) {
        return res.status(400).json({ error: 'Budget parameter must be a positive integer.' });
      }
      const parsedBudget = Number(rawBudget);
      if (!Number.isFinite(parsedBudget) || parsedBudget <= 0 || parsedBudget > 10000000) {
        return res.status(400).json({ error: 'Budget parameter must be between 1 and 10,000,000.' });
      }
      maxBudget = parsedBudget;
    }
    const brand = typeof req.query.brand === 'string' && req.query.brand.trim()
      ? req.query.brand.trim().slice(0, 60)
      : undefined;
    const laptops = db.getLaptopsByFilter({ maxPrice: maxBudget, brand });
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    res.json({ data: laptops, total: laptops.length });
  } catch {
    res.status(500).json({ error: 'Failed to retrieve laptops catalog.' });
  }
});

// 3. Single laptop by slug
app.get('/api/laptops/:slug', (req: Request, res: Response) => {
  try {
    const slug = req.params.slug;
    const laptop = db.getLaptopBySlug(slug);
    if (!laptop) {
      return res.status(404).json({ error: 'Laptop not found in catalog.', code: 'NOT_FOUND' });
    }
    const sources = db.getSourcesForLaptop(laptop.id);
    const prices = db.getPricesForLaptop(laptop.id);
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    res.json({ data: laptop, sources, prices });
  } catch {
    res.status(500).json({ error: 'Internal error loading laptop details.' });
  }
});

// 4. Recommendation calculation endpoint with schema validation and rate limiting
app.post('/api/recommendations', rateLimiter(25, 60000, 'recommendations'), (req: Request, res: Response) => {
  try {
    const parseResult = QuizAnswersSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid questionnaire submission.',
        details: parseResult.error.flatten().fieldErrors
      });
    }

    const answers = parseResult.data;
    const catalog = db.getAllLaptops();
    const recommendations = getRecommendations(catalog, answers);

    // Record recommendation session (anonymized)
    const session = db.saveRecommendationSession(
      answers,
      recommendations.map(r => r.laptop.slug)
    );

    res.json({
      sessionId: session.id,
      recommendations,
      timestamp: session.created_at,
      metadata: {
        totalEvaluated: catalog.length,
        data_status: 'Development data'
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Recommendation calculation failed.' });
  }
});

// 5. Compare laptops endpoint
app.get('/api/compare', (req: Request, res: Response) => {
  try {
    const parseResult = ComparisonQuerySchema.safeParse(req.query);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid comparison parameters.',
        details: parseResult.error.flatten().fieldErrors
      });
    }

    const slugs = Array.from(new Set(parseResult.data.slugs)); // eliminate duplicates
    const laptops = slugs
      .map(slug => db.getLaptopBySlug(slug))
      .filter((lap): lap is NonNullable<typeof lap> => !!lap);

    if (laptops.length === 0) {
      return res.status(404).json({ error: 'No valid laptops found for comparison.' });
    }

    const session = db.saveComparisonSession(laptops.map(l => l.slug));

    res.json({
      sessionId: session.id,
      laptops,
      requestedCount: slugs.length,
      matchedCount: laptops.length
    });
  } catch (error) {
    res.status(500).json({ error: 'Comparison service encountered an issue.' });
  }
});

// 6. Safe retailer redirect with strict domain allowlist
app.get('/api/redirect', rateLimiter(60, 60000, 'redirect'), (req: Request, res: Response) => {
  const targetUrl = req.query.url;
  if (!targetUrl || typeof targetUrl !== 'string') {
    return res.status(400).send('Missing target URL parameter.');
  }

  const check = validateRetailerRedirect(targetUrl);
  if (!check.isValid || !check.url) {
    return res.status(403).send(`Redirect blocked: ${check.error || 'Untrusted domain'}`);
  }

  // Safe redirect using normalized URL
  res.redirect(302, check.url);
});

// 7. Contact form submission
app.post('/api/contact', rateLimiter(10, 60000, 'contact'), (req: Request, res: Response) => {
  try {
    const parseResult = ContactFormSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: parseResult.error.flatten().fieldErrors
      });
    }

    // In a production setup, this would store to DB or dispatch email notification
    res.json({
      success: true,
      message: 'Thank you for your feedback! We will review your note and course suggestions.'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to process feedback.' });
  }
});

// ----------------------------------------------------
// AUTHENTICATION & ACCOUNT API ROUTES
// ----------------------------------------------------

// Sign Up
app.post('/api/auth/signup', rateLimiter(15, 60000, 'auth-signup'), async (req: Request, res: Response) => {
  try {
    const parseResult = SignupSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid registration input.',
        details: parseResult.error.flatten().fieldErrors
      });
    }

    const { name, email, password } = parseResult.data;
    const existing = db.getUserByEmail(email);
    if (existing) {
      return res.status(409).json({
        error: 'An account with this email address already exists. Please log in.',
        code: 'EMAIL_ALREADY_EXISTS'
      });
    }

    const { hash, salt } = await hashPassword(password);
    const userProfile = db.createUser({
      name,
      email,
      password_hash: hash,
      password_salt: salt
    });

    const token = generateSecureToken(32);
    db.createSession(userProfile.id, token);

    res.status(201).json({
      success: true,
      user: userProfile,
      token
    });
  } catch {
    res.status(500).json({ error: 'Failed to create user account.' });
  }
});

// Log In
app.post('/api/auth/login', rateLimiter(20, 60000, 'auth-login'), async (req: Request, res: Response) => {
  try {
    const parseResult = LoginSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid login input.',
        details: parseResult.error.flatten().fieldErrors
      });
    }

    const { email, password } = parseResult.data;
    const user = db.getUserByEmail(email);
    if (!user) {
      return res.status(401).json({
        error: 'Invalid email or password.',
        code: 'INVALID_CREDENTIALS'
      });
    }

    const isValid = await verifyPassword(password, user.password_hash, user.password_salt);
    if (!isValid) {
      return res.status(401).json({
        error: 'Invalid email or password.',
        code: 'INVALID_CREDENTIALS'
      });
    }

    const token = generateSecureToken(32);
    db.createSession(user.id, token);

    res.json({
      success: true,
      user: db.sanitizeUser(user),
      token
    });
  } catch {
    res.status(500).json({ error: 'Failed to authenticate user.' });
  }
});

// Get Current User Profile (Authenticated)
app.get('/api/auth/me', authenticateUser, (req: Request, res: Response) => {
  const user = (req as any).user;
  res.json({
    user: db.sanitizeUser(user)
  });
});

// Log Out
app.post('/api/auth/logout', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7).trim();
    db.deleteSession(token);
  }
  res.json({ success: true, message: 'Logged out successfully.' });
});

// Request Password Reset
app.post('/api/auth/forgot-password', rateLimiter(10, 60000, 'auth-forgot'), (req: Request, res: Response) => {
  try {
    const parseResult = ForgotPasswordSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Please enter a valid email address.'
      });
    }

    const { email } = parseResult.data;
    const resetToken = generateSecureToken(24);
    const record = db.createPasswordResetToken(email, resetToken);

    const payload: { success: boolean; message: string; resetToken?: string } = {
      success: true,
      message: 'If an account exists with that email address, password reset instructions have been sent.'
    };

    // Only return a sandbox reset token when explicitly opted in outside production
    if (!IS_PROD && process.env.ALLOW_SANDBOX_RESET === 'true' && record) {
      payload.resetToken = record.token;
    }

    res.json(payload);
  } catch {
    res.status(500).json({ error: 'Failed to initiate password reset.' });
  }
});

// Reset Password with Token
app.post('/api/auth/reset-password', rateLimiter(10, 60000, 'auth-reset'), async (req: Request, res: Response) => {
  try {
    const parseResult = ResetPasswordSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid password reset input.',
        details: parseResult.error.flatten().fieldErrors
      });
    }

    const { token, newPassword } = parseResult.data;
    const record = db.getPasswordResetToken(token);
    if (!record) {
      return res.status(400).json({
        error: 'Password reset token is invalid or has expired. Please request a new one.',
        code: 'INVALID_RESET_TOKEN'
      });
    }

    const { hash, salt } = await hashPassword(newPassword);
    db.updateUserPassword(record.user_id, hash, salt);
    db.markPasswordResetUsed(token);
    db.deleteUserSessions(record.user_id);

    res.json({
      success: true,
      message: 'Your password has been successfully reset. You can now log in with your new credentials.'
    });
  } catch {
    res.status(500).json({ error: 'Failed to reset password.' });
  }
});

// Change Password (Authenticated)
app.post('/api/auth/change-password', authenticateUser, async (req: Request, res: Response) => {
  try {
    const parseResult = ChangePasswordSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid password update input.',
        details: parseResult.error.flatten().fieldErrors
      });
    }

    const user = (req as any).user;
    const currentSession = (req as any).session;
    const { currentPassword, newPassword } = parseResult.data;

    const isMatch = await verifyPassword(currentPassword, user.password_hash, user.password_salt);
    if (!isMatch) {
      return res.status(400).json({
        error: 'Your current password does not match our records.',
        code: 'CURRENT_PASSWORD_INCORRECT'
      });
    }

    const { hash, salt } = await hashPassword(newPassword);
    db.updateUserPassword(user.id, hash, salt);
    db.deleteUserSessions(user.id, currentSession?.token);

    res.json({
      success: true,
      message: 'Password updated successfully.'
    });
  } catch {
    res.status(500).json({ error: 'Failed to update password.' });
  }
});

// ----------------------------------------------------
// SAVED LAPTOPS & QUIZ RESULTS ROUTES (AUTHENTICATED)
// ----------------------------------------------------

// Get Saved Laptops
app.get('/api/user/saved-laptops', authenticateUser, (req: Request, res: Response) => {
  const user = (req as any).user;
  const saved = db.getSavedLaptopsForUser(user.id);
  res.json({ data: saved });
});

// Save a Laptop
app.post('/api/user/saved-laptops', authenticateUser, (req: Request, res: Response) => {
  try {
    const parseResult = SaveLaptopSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: 'Invalid laptop save payload.' });
    }

    const user = (req as any).user;
    const { laptopSlug, notes } = parseResult.data;
    const item = db.saveLaptopForUser(user.id, laptopSlug, notes);

    if (!item) {
      return res.status(404).json({ error: 'Laptop not found in catalog.' });
    }

    res.status(201).json({ success: true, data: item });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save laptop.' });
  }
});

// Remove a Saved Laptop
app.delete('/api/user/saved-laptops/:slug', authenticateUser, (req: Request, res: Response) => {
  const user = (req as any).user;
  const slug = req.params.slug;
  const removed = db.removeSavedLaptopForUser(user.id, slug);
  res.json({ success: true, removed });
});

// Get Saved Quiz Results
app.get('/api/user/saved-results', authenticateUser, (req: Request, res: Response) => {
  const user = (req as any).user;
  const results = db.getSavedQuizResultsForUser(user.id);
  res.json({ data: results });
});

// Save a Quiz Result
app.post('/api/user/saved-results', authenticateUser, (req: Request, res: Response) => {
  try {
    const parseResult = SaveQuizResultSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid quiz result payload.',
        details: parseResult.error.flatten().fieldErrors
      });
    }

    const user = (req as any).user;
    const { title, answers, topRecommendations } = parseResult.data;
    const record = db.saveQuizResultForUser(user.id, title || '', answers, topRecommendations);

    res.status(201).json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save quiz result.' });
  }
});

// Delete a Saved Quiz Result
app.delete('/api/user/saved-results/:id', authenticateUser, (req: Request, res: Response) => {
  const user = (req as any).user;
  const id = req.params.id;
  const deleted = db.deleteSavedQuizResultForUser(user.id, id);
  res.json({ success: true, deleted });
});

// ----------------------------------------------------
// AFFILIATE OFFERS & DEALS RADAR API
// ----------------------------------------------------

app.get('/api/deals', (_req: Request, res: Response) => {
  try {
    const deals = getCachedDeals();
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    res.json({
      success: true,
      count: deals.length,
      deals,
      verified_at: new Date().toISOString()
    });
  } catch {
    res.status(500).json({ error: 'Failed to retrieve student deals.' });
  }
});

app.get('/api/affiliate/offers/:slug', (req: Request, res: Response) => {
  const laptop = db.getLaptopBySlug(req.params.slug);
  if (!laptop) {
    return res.status(404).json({ error: 'Laptop not found in catalog.' });
  }

  const offers = getAffiliateOffersForLaptop(laptop);
  const primary = getPrimaryAffiliateOffer(laptop);
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  res.json({
    laptop_slug: laptop.slug,
    laptop_model: laptop.model,
    primary_offer: primary,
    all_offers: offers,
    disclosure: 'When you purchase through partner links, LaptopMatch may earn an affiliate commission at no extra cost to you.'
  });
});

// Real-Time Outbound Affiliate Redirect & Click Tracker
app.get('/api/affiliate/redirect', rateLimiter(60, 60000, 'affiliate-redirect'), (req: Request, res: Response) => {
  const laptopSlug = typeof req.query.laptop_slug === 'string' ? req.query.laptop_slug.trim() : '';
  const requestedPartnerId = typeof req.query.partner_id === 'string' ? req.query.partner_id.trim() : 'amazon-in';
  const activeAmazonTag = getAmazonAssociateTag();

  if (!laptopSlug) {
    return res.redirect(302, `https://www.amazon.in/?tag=${encodeURIComponent(activeAmazonTag)}`);
  }

  const laptop = db.getLaptopBySlug(laptopSlug);
  if (!laptop) {
    return res.redirect(302, `https://www.amazon.in/?tag=${encodeURIComponent(activeAmazonTag)}`);
  }

  // Strictly match partner_id against configured allowlist
  const partner = AFFILIATE_PARTNER_CONFIGS.find(p => p.id === requestedPartnerId) || AFFILIATE_PARTNER_CONFIGS[0];
  const rawSrc = typeof req.query.src === 'string' ? req.query.src : 'Deal Radar';
  const safeSrc = rawSrc.replace(/[\r\n\t\x00-\x1f\x7f]+/g, ' ').trim().slice(0, 60) || 'Deal Radar';

  // Record outbound click for the monetization control center
  const estimatedCommission = laptop.reference_price_inr
    ? Math.round(laptop.reference_price_inr * 0.035)
    : 0;

  db.recordAffiliateClick({
    laptop_slug: laptop.slug,
    laptop_name: `${laptop.brand} ${laptop.model}`,
    partner_id: partner.id,
    partner_name: partner.name,
    estimated_commission_inr: estimatedCommission,
    page_source: safeSrc
  });

  // Build target affiliate URL
  const targetUrl = partner.id === 'amazon-in'
    ? buildAmazonAffiliateUrl(laptop).url
    : partner.buildUrl(laptop);

  const check = validateRetailerRedirect(targetUrl);
  if (!check.isValid || !check.url) {
    return res.redirect(302, `https://www.amazon.in/?tag=${encodeURIComponent(activeAmazonTag)}`);
  }

  res.redirect(302, check.url);
});

// Outbound click logs for Monetization Control Center (Admin authenticated)
app.get('/api/affiliate/clicks', authenticateUser, (req: Request, res: Response) => {
  const user = (req as any).user;
  if (!isAdminUser(user.email)) {
    return res.status(403).json({
      error: 'Admin access is required to view aggregate affiliate click logs.',
      code: 'FORBIDDEN'
    });
  }
  res.json({
    success: true,
    clicks: db.getAffiliateClicks()
  });
});

// Price Drop Alerts API
app.post('/api/alerts', rateLimiter(20, 60 * 1000, 'alerts-create'), (req: Request, res: Response) => {
  try {
    const parseResult = PriceAlertSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid price alert request.',
        details: parseResult.error.flatten().fieldErrors
      });
    }

    const data = parseResult.data;
    const laptop = db.getLaptopBySlug(data.laptop_slug);
    if (!laptop) {
      return res.status(404).json({ error: 'Laptop not found in catalog.' });
    }

    const alert = db.createPriceAlert({
      laptop_id: laptop.id,
      laptop_slug: laptop.slug,
      laptop_name: `${laptop.brand} ${laptop.model}`,
      target_price_inr: data.target_price_inr,
      current_price_inr: laptop.reference_price_inr || data.current_price_inr || data.target_price_inr,
      contact_type: data.contact_type,
      contact_value: data.contact_value
    });

    res.status(201).json({
      success: true,
      message: `Price drop alert saved for target price of ₹${data.target_price_inr.toLocaleString('en-IN')}.`,
      alert: {
        id: alert.id,
        laptop_slug: alert.laptop_slug,
        laptop_name: alert.laptop_name,
        target_price_inr: alert.target_price_inr,
        status: alert.status,
        created_at: alert.created_at
      }
    });
  } catch {
    res.status(500).json({ error: 'Failed to create price alert.' });
  }
});

app.get('/api/alerts', authenticateUser, (req: Request, res: Response) => {
  const user = (req as any).user;
  const allAlerts = db.getAllPriceAlerts();
  const visibleAlerts = isAdminUser(user.email)
    ? allAlerts
    : allAlerts.filter((a) => a.contact_type === 'email' && a.contact_value.toLowerCase() === user.email.toLowerCase());

  res.json({
    success: true,
    alerts: visibleAlerts
  });
});

// ----------------------------------------------------
// GEMINI MULTI-TURN CHAT API
// ----------------------------------------------------

app.post('/api/chat', rateLimiter(30, 60 * 1000, 'chat'), async (req: Request, res: Response) => {
  try {
    const parseResult = ChatRequestSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid chat request.',
        details: parseResult.error.flatten().fieldErrors,
        code: 'INVALID_CHAT_REQUEST'
      });
    }

    const { messages, role, model, context } = parseResult.data;

    const result = await generateChatResponse({
      messages,
      role,
      model,
      context
    });

    res.json({
      success: true,
      reply: result.reply,
      model: result.model,
      role: result.role,
      timestamp: new Date().toISOString()
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('Gemini chat error:', message);
    const isApiKeyError = message.includes('GEMINI_API_KEY');

    res.status(isApiKeyError ? 503 : 500).json({
      error: isApiKeyError
        ? 'The advisor service is currently unavailable because its API key is not configured.'
        : 'Unable to generate a response right now. Please try again in a moment.',
      code: isApiKeyError ? 'API_KEY_MISSING' : 'GENERATION_ERROR'
    });
  }
});

// 8. Robots.txt
app.get('/robots.txt', (req: Request, res: Response) => {
  const baseUrl = getSiteOrigin(req);
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.type('text/plain');
  res.send(`User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /account\nDisallow: /monetization\n\nSitemap: ${baseUrl}/sitemap.xml`);
});

// 9. Sitemap.xml
app.get('/sitemap.xml', (req: Request, res: Response) => {
  const baseUrl = getSiteOrigin(req);
  const laptops = db.getAllLaptops();
  const staticRoutes = [
    '',
    '/quiz',
    '/results',
    '/compare',
    '/how-it-works',
    '/about',
    '/affiliate-disclosure',
    '/privacy',
    '/terms',
    '/contact',
    '/guides',
    '/advisor',
    '/will-it-run',
    '/deals',
    '/best-laptops-for-engineering-students',
    '/best-laptops-for-coding',
    '/best-laptops-under-50000',
    '/best-laptops-under-70000',
    '/best-laptops-under-100000'
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${staticRoutes.map(r => `
  <url>
    <loc>${baseUrl}${r}</loc>
    <changefreq>weekly</changefreq>
    <priority>${r === '' ? '1.0' : '0.8'}</priority>
  </url>`).join('')}
  ${laptops.map(l => `
  <url>
    <loc>${baseUrl}/laptops/${l.slug}</loc>
    <lastmod>${l.verified_at}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`).join('')}
</urlset>`;
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.type('application/xml');
  res.send(xml);
});

// Unknown API routes return JSON 404 instead of SPA index.html
app.use('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found.', code: 'NOT_FOUND' });
});

// JSON error handler for malformed payloads or unexpected API errors
app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) {
    return next(err);
  }
  const status = typeof (err as { status?: number })?.status === 'number'
    ? (err as { status: number }).status
    : 500;
  if (req.path.startsWith('/api/')) {
    return res.status(status).json({
      error: status === 400 ? 'Invalid request payload.' : 'An unexpected server error occurred.',
      code: status === 400 ? 'BAD_REQUEST' : 'INTERNAL_ERROR'
    });
  }
  next(err);
});

// ----------------------------------------------------
// VITE MIDDLEWARE & STATIC SERVING
// ----------------------------------------------------
async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath, { maxAge: '1h' }));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Only bind port listener when running as standalone process, not on Vercel Serverless
  if (!process.env.VERCEL) {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`LaptopMatch server running on http://0.0.0.0:${PORT}`);
    });
  }
}

// Automatically start server unless imported as a module in serverless functions
if (!process.env.VERCEL) {
  startServer();
}

export default app;
