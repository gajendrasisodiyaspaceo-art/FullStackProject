import { z } from "zod";

// Reusable bilingual schema
const bilingualRequired = z.object({
  en: z.string().min(1, "English value is required"),
  ar: z.string().min(1, "Arabic value is required"),
});

const bilingualOptional = z.object({
  en: z.string().optional().default(""),
  ar: z.string().optional().default(""),
});

// Product schemas
export const productFormSchema = z.object({
  name: bilingualRequired,
  slug: bilingualRequired,
  description: bilingualOptional,
  shortDescription: bilingualOptional,
  sku: z.string().min(1, "SKU is required"),
  category: z.string().min(1, "Category is required"),
  subcategory: z.string().optional(),
  brand: z.string().optional(),
  basePrice: z.coerce.number().min(0, "Price must be positive"),
  salePrice: z.coerce.number().min(0).optional(),
  currency: z.string().default("SAR"),
  taxRate: z.coerce.number().min(0).default(15),
  hasVariants: z.boolean().default(false),
  stockQuantity: z.coerce.number().int().min(0).default(0),
  lowStockThreshold: z.coerce.number().int().min(0).default(10),
  safetyStock: z.coerce.number().int().min(0).default(5),
  allowBackorder: z.boolean().default(false),
  isActive: z.boolean().default(true),
  isDraft: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  tags: z.array(z.string()).default([]),
  seo: z
    .object({
      metaTitle: bilingualOptional,
      metaDescription: bilingualOptional,
      keywords: z.array(z.string()).default([]),
    })
    .optional(),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

// Variant schema
export const variantFormSchema = z.object({
  sku: z.string().min(1, "SKU is required"),
  attributes: z.record(z.string(), z.string()),
  price: z.coerce.number().min(0, "Price must be positive"),
  salePrice: z.coerce.number().min(0).optional(),
  stockQuantity: z.coerce.number().int().min(0).default(0),
  lowStockThreshold: z.coerce.number().int().min(0).default(10),
  weight: z.coerce.number().min(0).optional(),
  dimensions: z
    .object({
      length: z.coerce.number().min(0).optional(),
      width: z.coerce.number().min(0).optional(),
      height: z.coerce.number().min(0).optional(),
    })
    .optional(),
  isActive: z.boolean().default(true),
});

export type VariantFormValues = z.infer<typeof variantFormSchema>;

// Category schema
export const categoryFormSchema = z.object({
  name: bilingualRequired,
  slug: bilingualRequired,
  description: bilingualOptional,
  image: z.string().optional(),
  icon: z.string().optional(),
  parent: z.string().nullable().optional(),
  level: z.coerce.number().int().min(0).max(2).default(0),
  sortOrder: z.coerce.number().int().min(0, "Sort order must be 0 or greater").default(0),
  isActive: z.boolean().default(true),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;

// Coupon schema
export const couponFormSchema = z.object({
  code: z.string().min(1, "Coupon code is required"),
  type: z.enum(["percentage", "fixed", "free_shipping"]),
  value: z.coerce.number().min(0, "Value must be positive"),
  minOrderAmount: z.coerce.number().min(0).default(0),
  maxDiscount: z.coerce.number().min(0).optional(),
  usageLimit: z.coerce.number().int().min(1).optional(),
  perUserLimit: z.coerce.number().int().min(1).default(1),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  isActive: z.boolean().default(true),
});

export type CouponFormValues = z.infer<typeof couponFormSchema>;

// Order status update schema
export const orderStatusSchema = z.object({
  status: z.string().min(1, "Status is required"),
  note: z.string().max(500).optional(),
});

// Tracking schema
export const trackingFormSchema = z.object({
  trackingNumber: z.string().min(1, "Tracking number is required"),
  courierName: z.string().min(1, "Courier name is required"),
  courierTrackingUrl: z.string().url().optional().or(z.literal("")),
  estimatedDelivery: z.string().optional(),
});

export type TrackingFormValues = z.infer<typeof trackingFormSchema>;

// Return status update
export const returnStatusSchema = z.object({
  status: z.string().min(1, "Status is required"),
  note: z.string().max(500).optional(),
  refundAmount: z.coerce.number().min(0).optional(),
});
