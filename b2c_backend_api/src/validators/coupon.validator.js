import { z } from 'zod';
import { objectIdSchema } from './common.validator.js';
import { COUPON_TYPES } from '../utils/constants.js';

export const createCouponSchema = z.object({
  body: z.object({
    code: z.string().min(1),
    type: z.enum(Object.values(COUPON_TYPES)),
    value: z.number().min(0),
    minOrderAmount: z.number().min(0).optional(),
    maxDiscount: z.number().min(0).optional(),
    applicableProducts: z.array(objectIdSchema).optional(),
    applicableCategories: z.array(objectIdSchema).optional(),
    usageLimit: z.number().int().min(1).optional(),
    perUserLimit: z.number().int().min(1).optional(),
    startDate: z.string().datetime(),
    endDate: z.string().datetime(),
    isActive: z.boolean().optional(),
  }),
});

export const updateCouponSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    code: z.string().min(1).optional(),
    type: z.enum(Object.values(COUPON_TYPES)).optional(),
    value: z.number().min(0).optional(),
    minOrderAmount: z.number().min(0).optional(),
    maxDiscount: z.number().min(0).optional(),
    applicableProducts: z.array(objectIdSchema).optional(),
    applicableCategories: z.array(objectIdSchema).optional(),
    usageLimit: z.number().int().min(1).optional(),
    perUserLimit: z.number().int().min(1).optional(),
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
    isActive: z.boolean().optional(),
  }),
});
