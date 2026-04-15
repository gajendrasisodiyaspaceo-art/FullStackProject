import { z } from 'zod';
import { objectIdSchema } from './common.validator.js';

export const addToCartSchema = z.object({
  body: z.object({
    productId: objectIdSchema,
    variantId: objectIdSchema.optional(),
    quantity: z.number().int().min(1),
  }),
});

export const updateCartItemSchema = z.object({
  params: z.object({
    itemId: objectIdSchema,
  }),
  body: z.object({
    quantity: z.number().int().min(1),
  }),
});

export const applyCouponSchema = z.object({
  body: z.object({
    code: z.string().min(1),
  }),
});

export const syncCartSchema = z.object({
  body: z.object({
    items: z.array(z.object({
      productId: objectIdSchema,
      variantId: objectIdSchema.optional(),
      quantity: z.number().int().min(1),
    })),
  }),
});
