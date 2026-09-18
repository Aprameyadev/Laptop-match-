import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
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
  SaveQuizResultSchema
} from './src/engine/validation.ts';
import { getRecommendations } from './src/engine/scoring.ts';
import { hashPassword, verifyPassword, generateSecureToken } from './src/server/auth.ts';
import { getAffiliateOffersForLaptop, getPrimaryAffiliateOffer, AFFILIATE_PARTNER_CONFIGS } from './src/engine/affiliate.ts';
import { getAllStudentDeals } from './src/engine/deals.ts';
import { generateChatResponse, ChatRole } from './src/server/gemini.ts';

const app = express();
const PORT = 3000;

// Security & Parsing Middleware
app.use(express.json({ limit: '64kb' }));
app.use((req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Simple in-memory sliding window rate limiter
const ipRequests = new Map<string, { count: number; resetAt: number }>();
function rateLimiter(limit: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.headers['x-forwarded-for']?.toString() || 'anonymous';
    const now = Date.now();
    const record = ipRequests.get(ip);

    if (!record || now > record.resetAt) {
      ipRequests.set(ip, { count: 1, resetAt: now + windowMs });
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
    const maxBudget = req.query.budget ? parseInt(req.query.budget as string, 10) : undefined;
    const brand = req.query.brand ? (req.query.brand as string) : undefined;
    const laptops = db.getLaptopsByFilter({ maxPrice: maxBudget, brand });
    res.json({ data: laptops, total: laptops.length });
  } catch (error) {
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
    res.json({ data: laptop, sources, prices });
  } catch (error) {
    res.status(500).json({ error: 'Internal error loading laptop details.' });
  }
});

// 4. Recommendation calculation endpoint with schema validation and rate limiting
app.post('/api/recommendations', rateLimiter(25, 60000), (req: Request, res: Response) => {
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
app.get('/api/redirect', (req: Request, res: Response) => {
  const targetUrl = req.query.url;
  if (!targetUrl || typeof targetUrl !== 'string') {
    return res.status(400).send('Missing target URL parameter.');
  }

  const check = validateRetailerRedirect(targetUrl);
  if (!check.isValid) {
    return res.status(403).send(`Redirect blocked: ${check.error || 'Untrusted domain'}`);
  }

  // Safe redirect to retailer official site
  res.redirect(302, targetUrl);
});

// 7. Contact form submission
app.post('/api/contact', rateLimiter(10, 60000), (req: Request, res: Response) => {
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
app.post('/api/auth/signup', rateLimiter(15, 60000), (req: Request, res: Response) => {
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

    const { hash, salt } = hashPassword(password);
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
  } catch (error) {
    res.status(500).json({ error: 'Failed to create user account.' });
  }
});

// Log In
app.post('/api/auth/login', rateLimiter(20, 60000), (req: Request, res: Response) => {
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

    const isValid = verifyPassword(password, user.password_hash, user.password_salt);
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
  } catch (error) {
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
app.post('/api/auth/forgot-password', rateLimiter(10, 60000), (req: Request, res: Response) => {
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

    // In a production setup, this would dispatch an email. In sandbox mode, we return the token
    // so the student can complete password reset immediately without real SMTP.
    res.json({
      success: true,
      message: 'If an account exists with that email address, password reset instructions have been generated.',
      resetToken: record ? record.token : undefined
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to initiate password reset.' });
  }
});

// Reset Password with Token
app.post('/api/auth/reset-password', rateLimiter(10, 60000), (req: Request, res: Response) => {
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

    const { hash, salt } = hashPassword(newPassword);
    db.updateUserPassword(record.user_id, hash, salt);
    db.markPasswordResetUsed(token);

    res.json({
      success: true,
      message: 'Your password has been successfully reset. You can now log in with your new credentials.'
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to reset password.' });
  }
});

// Change Password (Authenticated)
app.post('/api/auth/change-password', authenticateUser, (req: Request, res: Response) => {
  try {
    const parseResult = ChangePasswordSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid password update input.',
        details: parseResult.error.flatten().fieldErrors
      });
    }

    const user = (req as any).user;
    const { currentPassword, newPassword } = parseResult.data;

    const isMatch = verifyPassword(currentPassword, user.password_hash, user.password_salt);
    if (!isMatch) {
      return res.status(400).json({
        error: 'Your current password does not match our records.',
        code: 'CURRENT_PASSWORD_INCORRECT'
      });
    }

    const { hash, salt } = hashPassword(newPassword);
    db.updateUserPassword(user.id, hash, salt);

    res.json({
      success: true,
      message: 'Password updated successfully.'
    });
  } catch (error) {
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

app.get('/api/deals', (req: Request, res: Response) => {
  try {
    const deals = getAllStudentDeals();
    res.json({
      success: true,
      count: deals.length,
      deals,
      verified_at: new Date().toISOString()
    });
  } catch (error) {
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
  res.json({
    laptop_slug: laptop.slug,
    laptop_model: laptop.model,
    primary_offer: primary,
    all_offers: offers,
    disclosure: 'When you purchase through partner links, LaptopMatch may earn an affiliate commission at no extra cost to you.'
  });
});

// Real-Time Outbound Affiliate Redirect & Click Tracker
app.get('/api/affiliate/redirect', (req: Request, res: Response) => {
  const laptopSlug = req.query.laptop_slug as string;
  const partnerId = (req.query.partner_id as string) || 'amazon-in';

  if (!laptopSlug) {
    return res.redirect(302, 'https://www.amazon.in/?tag=laptopmatch-21');
  }

  const laptop = db.getLaptopBySlug(laptopSlug);
  if (!laptop) {
    return res.redirect(302, 'https://www.amazon.in/?tag=laptopmatch-21');
  }

  // Record outbound click for the monetization control center
  const estimatedCommission = Math.round((laptop.reference_price_inr || 60000) * 0.035);
  const partner = AFFILIATE_PARTNER_CONFIGS.find(p => p.id === partnerId);
  const partnerName = partner ? partner.name : 'Amazon India';

  db.recordAffiliateClick({
    laptop_slug: laptop.slug,
    laptop_name: `${laptop.brand} ${laptop.model}`,
    partner_id: partnerId,
    partner_name: partnerName,
    estimated_commission_inr: estimatedCommission,
    page_source: (req.query.src as string) || 'Deal Radar'
  });

  // Build target affiliate URL
  let targetUrl = `https://www.amazon.in/s?k=${encodeURIComponent(`${laptop.brand} ${laptop.model}`)}&tag=laptopmatch-21`;
  if (partner) {
    targetUrl = partner.buildUrl(laptop);
  }

  res.redirect(302, targetUrl);
});

// Outbound click logs for Monetization Control Center
app.get('/api/affiliate/clicks', (req: Request, res: Response) => {
  res.json({
    success: true,
    clicks: db.getAffiliateClicks()
  });
});

// Price Drop Alerts API
app.post('/api/alerts', rateLimiter(30, 60 * 1000), (req: Request, res: Response) => {
  try {
    const { laptop_id, laptop_slug, laptop_name, target_price_inr, current_price_inr, contact_type, contact_value } = req.body;
    
    if (!laptop_slug || !target_price_inr || !contact_value) {
      return res.status(400).json({ error: 'Missing required alert fields.' });
    }

    const alert = db.createPriceAlert({
      laptop_id: laptop_id || '',
      laptop_slug,
      laptop_name: laptop_name || laptop_slug,
      target_price_inr: Number(target_price_inr),
      current_price_inr: Number(current_price_inr || target_price_inr),
      contact_type: contact_type === 'email' ? 'email' : 'whatsapp',
      contact_value: String(contact_value).trim()
    });

    res.status(201).json({
      success: true,
      message: `Price drop alert activated for target price of ₹${Number(target_price_inr).toLocaleString('en-IN')}`,
      alert
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create price alert.' });
  }
});

app.get('/api/alerts', (req: Request, res: Response) => {
  res.json({
    success: true,
    alerts: db.getAllPriceAlerts()
  });
});

// ----------------------------------------------------
// GEMINI MULTI-TURN CHAT API
// ----------------------------------------------------

app.post('/api/chat', rateLimiter(40, 60 * 1000), async (req: Request, res: Response) => {
  try {
    const { messages, role = 'academic', model, context } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: 'Invalid request: "messages" must be a non-empty array of { role, content } objects.',
        code: 'INVALID_MESSAGES'
      });
    }

    // Validate message structure
    for (const msg of messages) {
      if (!msg || typeof msg.content !== 'string' || !['user', 'assistant'].includes(msg.role)) {
        return res.status(400).json({
          error: 'Each message must have role "user" or "assistant" and a string content property.',
          code: 'MALFORMED_MESSAGE'
        });
      }
    }

    const validRoles: ChatRole[] = ['academic', 'hardware', 'budget', 'fast'];
    const safeRole: ChatRole = validRoles.includes(role) ? role : 'academic';

    const result = await generateChatResponse({
      messages,
      role: safeRole,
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
  } catch (error: any) {
    console.error('Gemini chat error:', error);
    const errorMessage = error?.message || 'Failed to generate AI response.';
    const isApiKeyError = errorMessage.includes('GEMINI_API_KEY');

    res.status(isApiKeyError ? 503 : 500).json({
      error: isApiKeyError 
        ? 'Gemini API key is not configured. Please ensure GEMINI_API_KEY is configured in Settings > Secrets.' 
        : errorMessage,
      code: isApiKeyError ? 'API_KEY_MISSING' : 'GENERATION_ERROR'
    });
  }
});

// 8. Robots.txt
app.get('/robots.txt', (req: Request, res: Response) => {
  res.type('text/plain');
  res.send(`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: https://laptopmatch.app/sitemap.xml`);
});

// 9. Sitemap.xml
app.get('/sitemap.xml', (req: Request, res: Response) => {
  res.type('application/xml');
  const baseUrl = 'https://laptopmatch.app';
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
    '/account',
    '/advisor',
    '/will-it-run',
    '/deals',
    '/monetization',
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
  res.send(xml);
});

// ----------------------------------------------------
// VITE MIDDLEWARE & STATIC SERVING
// ----------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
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
