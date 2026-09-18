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
  preferredBrands: z.array(z.string()).default([]),
  requiredSoftware: z.array(z.string()).default([])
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


/**
 * Validates whether a target URL is strictly safe and permitted for retailer redirection.
 * Prevents open-redirect security vulnerabilities.
 */
export function validateRetailerRedirect(targetUrlStr: string): { isValid: boolean; domain?: string; error?: string } {
  try {
    const parsed = new URL(targetUrlStr);
    
    // Only permit standard HTTPS protocols
    if (parsed.protocol !== 'https:') {
      return { isValid: false, error: 'Only secure HTTPS protocols are permitted.' };
    }

    const host = parsed.hostname.toLowerCase();
    
    // Check against strict allowlist
    const isAllowed = RETAILER_ALLOWLIST.some(retailer => {
      return host === retailer.domain || host.endsWith('.' + retailer.domain);
    });

    if (!isAllowed) {
      return { isValid: false, error: 'Destination domain is not in the verified retailer allowlist.' };
    }

    return { isValid: true, domain: host };
  } catch {
    return { isValid: false, error: 'Invalid URL format.' };
  }
}
