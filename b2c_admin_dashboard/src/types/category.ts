import { BilingualField } from "./common";

export interface CategorySeo {
  metaTitle?: BilingualField;
  metaDescription?: BilingualField;
}

export interface Category {
  _id: string;
  name: BilingualField;
  slug: BilingualField;
  description?: BilingualField;
  image?: string;
  icon?: string;
  parent: string | null | { _id: string; name: BilingualField };
  level: number;
  sortOrder: number;
  seo?: CategorySeo;
  facets: string[];
  isActive: boolean;
  productCount: number;
  children?: Category[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateCategoryPayload {
  name: BilingualField;
  slug: BilingualField;
  description?: BilingualField;
  image?: string;
  icon?: string;
  parent?: string | null;
  level?: number;
  sortOrder?: number;
  seo?: CategorySeo;
  facets?: string[];
  isActive?: boolean;
}

export interface UpdateCategoryPayload extends Partial<CreateCategoryPayload> {}

export interface ReorderCategoryPayload {
  categories: { id: string; sortOrder: number }[];
}
