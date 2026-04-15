import { BilingualField, PaginationParams } from "./common";

export interface ProductImage {
  _id: string;
  url: string;
  alt?: BilingualField;
  sortOrder: number;
  isDefault: boolean;
}

export interface ProductAttribute {
  name: BilingualField;
  value: BilingualField;
}

export interface ProductSeo {
  metaTitle?: BilingualField;
  metaDescription?: BilingualField;
  keywords?: string[];
}

export interface DeliveryEstimate {
  min?: number;
  max?: number;
  unit: string;
}

export interface ProductFaq {
  question: BilingualField;
  answer: BilingualField;
}

export interface Product {
  _id: string;
  name: BilingualField;
  slug: BilingualField;
  description?: BilingualField;
  shortDescription?: BilingualField;
  sku: string;
  category: string | { _id: string; name: BilingualField };
  subcategory?: string | { _id: string; name: BilingualField };
  brand?: string;
  images: ProductImage[];
  basePrice: number;
  salePrice?: number;
  currency: string;
  taxRate: number;
  hasVariants: boolean;
  variants: string[] | ProductVariant[];
  attributes: ProductAttribute[];
  specifications: ProductAttribute[];
  warranty?: BilingualField;
  returnPolicy?: BilingualField;
  deliveryEstimate?: DeliveryEstimate;
  faqs: ProductFaq[];
  seo?: ProductSeo;
  tags: string[];
  relatedProducts: string[];
  crossSellProducts: string[];
  averageRating: number;
  totalReviews: number;
  totalSold: number;
  viewCount: number;
  stockQuantity: number;
  lowStockThreshold: number;
  safetyStock: number;
  allowBackorder: boolean;
  isActive: boolean;
  isDraft: boolean;
  isFeatured: boolean;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductVariant {
  _id: string;
  product: string;
  sku: string;
  attributes: Record<string, string>;
  price: number;
  salePrice?: number;
  stockQuantity: number;
  lowStockThreshold: number;
  images: ProductImage[];
  weight?: number;
  dimensions?: {
    length?: number;
    width?: number;
    height?: number;
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductsQueryParams extends PaginationParams {
  category?: string;
  subcategory?: string;
  minPrice?: number;
  maxPrice?: number;
  brand?: string;
  sort?: string;
  search?: string;
  tags?: string;
  isFeatured?: string;
  isDraft?: string;
}

export interface CreateProductPayload {
  name: BilingualField;
  slug: BilingualField;
  description?: BilingualField;
  shortDescription?: BilingualField;
  sku: string;
  category: string;
  subcategory?: string;
  brand?: string;
  basePrice: number;
  salePrice?: number;
  currency?: string;
  taxRate?: number;
  hasVariants?: boolean;
  attributes?: ProductAttribute[];
  specifications?: ProductAttribute[];
  warranty?: BilingualField;
  returnPolicy?: BilingualField;
  deliveryEstimate?: DeliveryEstimate;
  faqs?: ProductFaq[];
  seo?: ProductSeo;
  tags?: string[];
  stockQuantity?: number;
  lowStockThreshold?: number;
  safetyStock?: number;
  allowBackorder?: boolean;
  isActive?: boolean;
  isDraft?: boolean;
  isFeatured?: boolean;
}

export interface UpdateProductPayload extends Partial<CreateProductPayload> {}

export interface CreateVariantPayload {
  sku: string;
  attributes: Record<string, string>;
  price: number;
  salePrice?: number;
  stockQuantity?: number;
  lowStockThreshold?: number;
  images?: { url: string; alt?: BilingualField; sortOrder?: number; isDefault?: boolean }[];
  weight?: number;
  dimensions?: { length?: number; width?: number; height?: number };
  isActive?: boolean;
}

export interface UpdateVariantPayload extends Partial<CreateVariantPayload> {}
