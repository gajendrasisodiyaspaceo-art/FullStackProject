import { z } from 'zod';
import { objectIdSchema } from './common.validator.js';

const bilingualString = (required = false) => {
  const obj = {
    en: required ? z.string().min(1) : z.string().optional(),
    ar: required ? z.string().min(1) : z.string().optional(),
  };
  return z.object(obj);
};

export const createCategorySchema = z.object({
  body: z.object({
    name: z.object({ en: z.string().min(1), ar: z.string().min(1) }),
    slug: z.object({ en: z.string().min(1), ar: z.string().min(1) }),
    description: bilingualString().optional(),
    image: z.string().optional(),
    icon: z.string().optional(),
    parent: objectIdSchema.nullable().optional(),
    level: z.number().int().min(0).max(2).optional(),
    sortOrder: z.number().int().optional(),
    seo: z.object({
      metaTitle: bilingualString().optional(),
      metaDescription: bilingualString().optional(),
    }).optional(),
    facets: z.array(z.string()).optional(),
    isActive: z.boolean().optional(),
  }),
});

export const updateCategorySchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: z.object({
    name: z.object({ en: z.string().min(1), ar: z.string().min(1) }).optional(),
    slug: z.object({ en: z.string().min(1), ar: z.string().min(1) }).optional(),
    description: bilingualString().optional(),
    image: z.string().optional(),
    icon: z.string().optional(),
    parent: objectIdSchema.nullable().optional(),
    level: z.number().int().min(0).max(2).optional(),
    sortOrder: z.number().int().optional(),
    seo: z.object({
      metaTitle: bilingualString().optional(),
      metaDescription: bilingualString().optional(),
    }).optional(),
    facets: z.array(z.string()).optional(),
    isActive: z.boolean().optional(),
  }),
});

export const reorderCategoriesSchema = z.object({
  body: z.object({
    categories: z.array(z.object({
      id: objectIdSchema,
      sortOrder: z.number().int(),
    })),
  }),
});
