import { z } from 'zod';
import { objectIdSchema } from './common.validator.js';

export const reviewListQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    isApproved: z.coerce.boolean().optional(),
    productId: objectIdSchema.optional(),
  }),
});
