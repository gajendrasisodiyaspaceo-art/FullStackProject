import { z } from 'zod';
import { phoneSchema } from './common.validator.js';

export const registerSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
    firstName: z.string().min(2, 'First name must be at least 2 characters').max(50),
    lastName: z.string().min(2, 'Last name must be at least 2 characters').max(50),
    phone: phoneSchema.optional(),
    preferredLanguage: z.enum(['en', 'ar']).optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address').optional(),
    phone: phoneSchema.optional(),
    password: z.string().min(1, 'Password is required'),
  }).refine(
    (data) => data.email || data.phone,
    { message: 'Either email or phone is required' },
  ),
});

export const socialLoginSchema = z.object({
  body: z.object({
    provider: z.enum(['google', 'apple']),
    idToken: z.string().min(1, 'ID token is required'),
  }),
});

export const sendOtpSchema = z.object({
  body: z.object({
    phone: phoneSchema,
    type: z.enum(['registration', 'login', 'password_reset', 'phone_verification']),
  }),
});

export const verifyOtpSchema = z.object({
  body: z.object({
    phone: phoneSchema,
    otp: z.string().length(6, 'OTP must be 6 digits'),
  }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    token: z.string().min(1, 'Reset token is required'),
    password: z.string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
  }),
});

export const refreshTokenSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1, 'Refresh token is required'),
  }),
});

export const verify2FASchema = z.object({
  body: z.object({
    twoFactorToken: z.string().min(1, '2FA token is required'),
    code: z.string().min(6).max(8),
  }),
});

export const enable2FASchema = z.object({
  body: z.object({
    code: z.string().length(6, 'Code must be 6 digits'),
  }),
});
