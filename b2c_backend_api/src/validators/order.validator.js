import { z } from 'zod';
import { objectIdSchema } from './common.validator.js';
import { ORDER_STATUSES, PAYMENT_METHODS } from '../utils/constants.js';

export const placeOrderSchema = z.object({
  body: z.object({
    shippingAddressId: objectIdSchema,
    paymentMethod: z.enum(Object.values(PAYMENT_METHODS)),
    notes: z.string().max(500).optional(),
  }),
});

export const orderListQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    status: z.enum(Object.values(ORDER_STATUSES)).optional(),
  }),
});

export const updateOrderStatusSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    status: z.enum(Object.values(ORDER_STATUSES)),
    note: z.string().max(500).optional(),
  }),
});

export const addTrackingSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    trackingNumber: z.string().min(1),
    courierName: z.string().min(1),
    courierTrackingUrl: z.string().url().optional(),
    estimatedDelivery: z.string().datetime().optional(),
  }),
});
