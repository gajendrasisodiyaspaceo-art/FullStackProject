import { z } from 'zod';
import { objectIdSchema, paginationSchema } from './common.validator.js';

const bilingualString = (required = false) => {
  return z.object({
    en: required ? z.string().min(1) : z.string().optional(),
    ar: required ? z.string().min(1) : z.string().optional(),
  });
};

const bilingualAttr = z.object({
  name: bilingualString(),
  value: bilingualString(),
});

const productImageSchema = z.object({
  url: z.string().min(1),
  alt: bilingualString().optional(),
  sortOrder: z.number().int().optional(),
  isDefault: z.boolean().optional(),
});

export const createProductSchema = z.object({
  body: z.object({
    name: z.object({ en: z.string().min(1), ar: z.string().min(1) }),
    slug: z.object({ en: z.string().min(1), ar: z.string().min(1) }),
    description: bilingualString().optional(),
    shortDescription: bilingualString().optional(),
    sku: z.string().min(1),
    category: objectIdSchema,
    subcategory: objectIdSchema.optional(),
    brand: z.string().optional(),
    images: z.array(productImageSchema).optional(),
    basePrice: z.number().min(0),
    salePrice: z.number().min(0).optional(),
    currency: z.string().default('SAR'),
    taxRate: z.number().min(0).optional(),
    hasVariants: z.boolean().optional(),
    attributes: z.array(bilingualAttr).optional(),
    specifications: z.array(bilingualAttr).optional(),
    warranty: bilingualString().optional(),
    returnPolicy: bilingualString().optional(),
    deliveryEstimate: z.object({
      min: z.number().int().min(0),
      max: z.number().int().min(0),
      unit: z.string().default('days'),
    }).optional(),
    faqs: z.array(z.object({
      question: bilingualString(),
      answer: bilingualString(),
    })).optional(),
    seo: z.object({
      metaTitle: bilingualString().optional(),
      metaDescription: bilingualString().optional(),
      keywords: z.array(z.string()).optional(),
    }).optional(),
    tags: z.array(z.string()).optional(),
    relatedProducts: z.array(objectIdSchema).optional(),
    crossSellProducts: z.array(objectIdSchema).optional(),
    stockQuantity: z.number().int().min(0).optional(),
    lowStockThreshold: z.number().int().min(0).optional(),
    safetyStock: z.number().int().min(0).optional(),
    allowBackorder: z.boolean().optional(),
    isActive: z.boolean().optional(),
    isDraft: z.boolean().optional(),
    isFeatured: z.boolean().optional(),
  }),
});

export const updateProductSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: z.object({
    name: z.object({ en: z.string().min(1), ar: z.string().min(1) }).optional(),
    slug: z.object({ en: z.string().min(1), ar: z.string().min(1) }).optional(),
    description: bilingualString().optional(),
    shortDescription: bilingualString().optional(),
    sku: z.string().min(1).optional(),
    category: objectIdSchema.optional(),
    subcategory: objectIdSchema.optional(),
    brand: z.string().optional(),
    images: z.array(productImageSchema).optional(),
    basePrice: z.number().min(0).optional(),
    salePrice: z.number().min(0).nullable().optional(),
    currency: z.string().optional(),
    taxRate: z.number().min(0).optional(),
    hasVariants: z.boolean().optional(),
    attributes: z.array(bilingualAttr).optional(),
    specifications: z.array(bilingualAttr).optional(),
    warranty: bilingualString().optional(),
    returnPolicy: bilingualString().optional(),
    deliveryEstimate: z.object({
      min: z.number().int().min(0),
      max: z.number().int().min(0),
      unit: z.string().default('days'),
    }).optional(),
    faqs: z.array(z.object({
      question: bilingualString(),
      answer: bilingualString(),
    })).optional(),
    seo: z.object({
      metaTitle: bilingualString().optional(),
      metaDescription: bilingualString().optional(),
      keywords: z.array(z.string()).optional(),
    }).optional(),
    tags: z.array(z.string()).optional(),
    relatedProducts: z.array(objectIdSchema).optional(),
    crossSellProducts: z.array(objectIdSchema).optional(),
    stockQuantity: z.number().int().min(0).optional(),
    lowStockThreshold: z.number().int().min(0).optional(),
    safetyStock: z.number().int().min(0).optional(),
    allowBackorder: z.boolean().optional(),
    isActive: z.boolean().optional(),
    isDraft: z.boolean().optional(),
    isFeatured: z.boolean().optional(),
  }),
});

export const createVariantSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: z.object({
    sku: z.string().min(1),
    attributes: z.record(z.string(), z.string()),
    price: z.number().min(0),
    salePrice: z.number().min(0).optional(),
    stockQuantity: z.number().int().min(0).optional(),
    lowStockThreshold: z.number().int().min(0).optional(),
    images: z.array(productImageSchema).optional(),
    weight: z.number().min(0).optional(),
    dimensions: z.object({
      length: z.number().min(0).optional(),
      width: z.number().min(0).optional(),
      height: z.number().min(0).optional(),
    }).optional(),
    isActive: z.boolean().optional(),
  }),
});

export const updateVariantSchema = z.object({
  params: z.object({
    id: objectIdSchema,
    variantId: objectIdSchema,
  }),
  body: createVariantSchema.shape.body.partial(),
});

export const productListQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    category: objectIdSchema.optional(),
    subcategory: objectIdSchema.optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
    brand: z.string().optional(),
    sort: z.enum(['price_asc', 'price_desc', 'newest', 'rating', 'popular']).optional(),
    search: z.string().optional(),
    tags: z.string().optional(),
    isFeatured: z.coerce.boolean().optional(),
  }),
});

export const submitReviewSchema = z.object({
  params: z.object({ id: objectIdSchema }),
  body: z.object({
    rating: z.number().int().min(1).max(5),
    title: z.string().max(200).optional(),
    comment: z.string().max(2000).optional(),
    images: z.array(z.string()).optional(),
  }),
});
