import { z } from 'zod';
import { objectIdSchema } from './common.validator.js';
import { RETURN_STATUSES, RETURN_REASONS } from '../utils/constants.js';

export const createReturnSchema = z.object({
  body: z.object({
    orderId: objectIdSchema,
    items: z.array(z.object({
      orderItemId: objectIdSchema,
      quantity: z.number().int().min(1),
      reason: z.enum(Object.values(RETURN_REASONS)),
      notes: z.string().max(500).optional(),
    })).min(1),
    images: z.array(z.string()).optional(),
  }),
});

export const returnListQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    status: z.enum(Object.values(RETURN_STATUSES)).optional(),
  }),
});

export const updateReturnStatusSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    status: z.enum(Object.values(RETURN_STATUSES)),
    note: z.string().max(500).optional(),
    refundAmount: z.number().min(0).optional(),
  }),
});
