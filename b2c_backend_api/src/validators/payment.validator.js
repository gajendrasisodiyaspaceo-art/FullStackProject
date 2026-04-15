import { z } from 'zod';
import { objectIdSchema } from './common.validator.js';
import { PAYMENT_METHODS } from '../utils/constants.js';

export const initiatePaymentSchema = z.object({
  body: z.object({
    orderId: objectIdSchema,
    method: z.enum(Object.values(PAYMENT_METHODS)),
    returnUrl: z.string().url().optional(),
  }),
});

export const confirmPaymentSchema = z.object({
  body: z.object({
    paymentId: z.string().min(1),
    providerPaymentId: z.string().min(1),
  }),
});
