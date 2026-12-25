import { z } from 'zod';
import { RETAILER_ALLOWLIST } from '../data/laptops.ts';

export const QuizAnswersSchema = z.object({
  course: z.string().min(1, 'Please select your course or area of study').max(100),
  mainUse: z.string().min(1, 'Please select your primary laptop use case').max(100),
  budget: z.number().int().min(20000, 'Minimum realistic student budget is ₹20,000').max(500000, 'Maximum budget capped at ₹5,00,000'),
  gamingPreference: z.string().min(1, 'Please select your gaming preference'),
  portabilityPreference: z.string().min(1, 'Please select portability priority'),
  batteryPreference: z.string().min(1, 'Please select battery preference'),
  priorityFactor: z.string().min(1, 'Please select what matters most'),
  preferredBrands: z.array(z.string().trim().min(1).max(80)).max(20).default([]),
  requiredSoftware: z.array(z.string().trim().min(1).max(80)).max(20).default([])
});

export const ContactFormSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please enter a valid email address').max(120),
  subject: z.string().trim().min(3, 'Subject must be at least 3 characters').max(150),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(2000),
  courseSuggestion: z.string().trim().max(100).optional(),
});

export const ComparisonQuerySchema = z.object({
  slugs: z.string().min(1).transform((val) => {
    return val.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  }).pipe(
    z.array(z.string().regex(/^[a-z0-9-]+$/, 'Invalid slug format'))
     .min(1, 'Provide at least 1 laptop slug')
     .max(3, 'Comparison is limited to a maximum of 3 laptops')
  )
});

// Authentication Schemas
export const SignupSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  email: z.string().trim().email('Please enter a valid email address').max(100),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128)
});

export const LoginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required')
});

export const ForgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address')
});

export const ResetPasswordSchema = z.object({
  token: z.string().min(10, 'Reset token is required'),
  newPassword: z.string().min(6, 'Password must be at least 6 characters').max(128)
});

export const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters').max(128)
});

export const SaveLaptopSchema = z.object({
  laptopSlug: z.string().min(1, 'Laptop slug is required'),
  notes: z.string().max(500, 'Notes max 500 characters').optional()
});

export const SaveQuizResultSchema = z.object({
  title: z.string().max(120).optional(),
  answers: QuizAnswersSchema,
  topRecommendations: z.array(z.object({
    laptop_slug: z.string(),
    laptop_name: z.string(),
    laptop_brand: z.string(),
    match_percentage: z.number(),
    category: z.enum(['Best Match', 'Best Value', 'Best Performance']),
    price_display: z.string()
  })).min(1, 'At least 1 recommendation is required')
});


export const PriceAlertSchema = z.object({
  laptop_id: z.string().trim().max(100).optional().default(''),
  laptop_slug: z.string().trim().min(1).max(120).regex(/^[a-z0-9-]+$/, 'Invalid laptop slug'),
  laptop_name: z.string().trim().min(1).max(160).optional(),
  target_price_inr: z.coerce.number().finite().int().min(10000).max(1000000),
  current_price_inr: z.coerce.number().finite().int().min(10000).max(1000000).optional(),
  contact_type: z.enum(['email', 'whatsapp']).default('email'),
  contact_value: z.string().trim().min(5).max(120)
}).superRefine((val, ctx) => {
  if (val.contact_type === 'email') {
    const emailCheck = z.string().email().safeParse(val.contact_value);
    if (!emailCheck.success) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['contact_value'], message: 'Enter a valid email address.' });
    }
  } else {
    const digitsOnly = val.contact_value.replace(/[\s+\-()]/g, '');
    if (!/^\d{10,15}$/.test(digitsOnly)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['contact_value'], message: 'Enter a valid WhatsApp phone number (10-15 digits).' });
    }
  }
});

export const ChatRequestSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().trim().min(1).max(2000)
  })).min(1).max(30),
  role: z.enum(['academic', 'hardware', 'budget', 'fast']).optional().default('academic'),
  model: z.string().trim().max(80).optional(),
  context: z.object({
    currentLaptopSlug: z.string().trim().max(120).optional(),
    studentDegree: z.string().trim().max(80).optional(),
    budgetLimit: z.number().finite().positive().max(10000000).optional()
  }).optional()
});

const MAX_ENCODED_QUIZ_LENGTH = 4096;

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(input: string): Uint8Array {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Encodes quiz answers into a compact, URL-safe base64url token for shareable result links.
 */
export function encodeQuizAnswers(answers: z.infer<typeof QuizAnswersSchema>): string {
  const json = JSON.stringify(answers);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

/**
 * Safely decodes and strictly validates an encoded quiz answer token from URL query parameters.
 */
export function decodeQuizAnswers(encoded: string): z.infer<typeof QuizAnswersSchema> | null {
  if (!encoded || typeof encoded !== 'string') return null;
  const trimmed = encoded.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_ENCODED_QUIZ_LENGTH) return null;
  if (!/^[A-Za-z0-9_-]+$/.test(trimmed)) return null;

  try {
    const bytes = base64UrlToBytes(trimmed);
    const json = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    const parsed: unknown = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return null;
    }
    const result = QuizAnswersSchema.safeParse(parsed);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

/**
 * Validates whether a target URL is strictly safe and permitted for retailer redirection.
 * Prevents open-redirect security vulnerabilities.
 */
export function validateRetailerRedirect(
  targetUrlStr: string
): { isValid: boolean; domain?: string; url?: string; error?: string } {
  try {
    const parsed = new URL(targetUrlStr);
    
    // Only permit standard HTTPS protocols
    if (parsed.protocol !== 'https:') {
      return { isValid: false, error: 'Only secure HTTPS protocols are permitted.' };
    }

    // Block embedded userinfo and non-default ports
    if (parsed.username || parsed.password) {
      return { isValid: false, error: 'URLs containing embedded credentials are not permitted.' };
    }
    if (parsed.port && parsed.port !== '443') {
      return { isValid: false, error: 'Non-default ports are not permitted.' };
    }

    const host = parsed.hostname.toLowerCase();

    // Require a concrete path on amzn.to short links
    if ((host === 'amzn.to' || host === 'www.amzn.to') && (!parsed.pathname || parsed.pathname === '/')) {
      return { isValid: false, error: 'Incomplete amzn.to short link.' };
    }
    
    // Check against strict allowlist
    const isAllowed = RETAILER_ALLOWLIST.some(retailer => {
      return host === retailer.domain || host.endsWith('.' + retailer.domain);
    });

    if (!isAllowed) {
      return { isValid: false, error: 'Destination domain is not in the verified retailer allowlist.' };
    }

    return { isValid: true, domain: host, url: parsed.toString() };
  } catch {
    return { isValid: false, error: 'Invalid URL format.' };
  }
}
