import { z } from 'zod';
import { phoneSchema, objectIdSchema } from './common.validator.js';

export const updateProfileSchema = z.object({
  body: z.object({
    firstName: z.string().min(2).max(50).optional(),
    lastName: z.string().min(2).max(50).optional(),
    email: z.string().email().optional(),
    phone: phoneSchema.optional(),
    avatar: z.string().url().optional(),
  }),
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Must contain at least one number'),
  }),
});

export const addressSchema = z.object({
  body: z.object({
    nickname: z.string().max(50).optional(),
    fullName: z.string().min(2).max(100),
    phone: phoneSchema,
    addressLine1: z.string().max(200).optional(),
    addressLine2: z.string().max(200).optional(),
    city: z.string().min(2).max(100),
    state: z.string().max(100).optional(),
    country: z.string().max(2).default('SA'),
    postalCode: z.string().max(10).optional(),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
    isDefault: z.boolean().optional(),
  }),
});

export const updateAddressSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    nickname: z.string().max(50).optional(),
    fullName: z.string().min(2).max(100).optional(),
    phone: phoneSchema.optional(),
    addressLine1: z.string().max(200).optional(),
    addressLine2: z.string().max(200).optional(),
    city: z.string().min(2).max(100).optional(),
    state: z.string().max(100).optional(),
    country: z.string().max(2).optional(),
    postalCode: z.string().max(10).optional(),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
    isDefault: z.boolean().optional(),
  }),
});

export const notificationPreferencesSchema = z.object({
  body: z.object({
    email: z.boolean().optional(),
    sms: z.boolean().optional(),
    push: z.boolean().optional(),
    whatsapp: z.boolean().optional(),
    promotions: z.boolean().optional(),
    orderUpdates: z.boolean().optional(),
    priceAlerts: z.boolean().optional(),
    stockAlerts: z.boolean().optional(),
  }),
});

export const updateLanguageSchema = z.object({
  body: z.object({
    language: z.enum(['en', 'ar']),
  }),
});

export const fcmTokenSchema = z.object({
  body: z.object({
    token: z.string().min(1, 'FCM token is required'),
  }),
});
