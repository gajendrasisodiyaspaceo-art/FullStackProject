import { PaginationParams } from "./common";

export interface CouponUsedBy {
  user: string;
  usedAt: string;
}

export interface Coupon {
  _id: string;
  code: string;
  type: "percentage" | "fixed" | "free_shipping";
  value: number;
  minOrderAmount: number;
  maxDiscount?: number;
  applicableProducts: string[];
  applicableCategories: string[];
  usageLimit?: number;
  usedCount: number;
  perUserLimit: number;
  usedBy: CouponUsedBy[];
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CouponsQueryParams extends PaginationParams {
  search?: string;
  type?: string;
  isActive?: string;
}

export interface CreateCouponPayload {
  code: string;
  type: "percentage" | "fixed" | "free_shipping";
  value: number;
  minOrderAmount?: number;
  maxDiscount?: number;
  applicableProducts?: string[];
  applicableCategories?: string[];
  usageLimit?: number;
  perUserLimit?: number;
  startDate: string;
  endDate: string;
  isActive?: boolean;
}

export interface UpdateCouponPayload extends Partial<CreateCouponPayload> {}
