import { z } from 'zod';
import { objectIdSchema } from './common.validator.js';
import { ROLES } from '../utils/constants.js';

export const userListQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    search: z.string().optional(),
    role: z.enum(Object.values(ROLES)).optional(),
    isActive: z.string().transform(val => val === 'true').optional(),
  }),
});

export const updateUserStatusSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    isActive: z.boolean(),
  }),
});

export const updateUserRoleSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    role: z.enum(Object.values(ROLES)),
  }),
});
