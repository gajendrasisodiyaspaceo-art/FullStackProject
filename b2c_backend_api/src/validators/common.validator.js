import { z } from 'zod';

export const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ObjectId');

export const phoneSchema = z.string().regex(/^5[0-9]{8}$/, 'Phone must be 9 digits and start with 5');

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const languageSchema = z.enum(['en', 'ar']);
