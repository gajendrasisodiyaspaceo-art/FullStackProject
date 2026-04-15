import apiClient from "@/lib/api-client";
import {
  ApiResponse,
  Coupon,
  CouponsQueryParams,
  CreateCouponPayload,
  UpdateCouponPayload,
} from "@/types";

export const couponsService = {
  getCoupons: (params: CouponsQueryParams) =>
    apiClient.get<ApiResponse<Coupon[]>>("/admin/coupons", { params }),

  getCouponById: (id: string) =>
    apiClient.get<ApiResponse<Coupon>>(`/admin/coupons/${id}`),

  createCoupon: (payload: CreateCouponPayload) =>
    apiClient.post<ApiResponse<Coupon>>("/admin/coupons", payload),

  updateCoupon: (id: string, payload: UpdateCouponPayload) =>
    apiClient.put<ApiResponse<Coupon>>(`/admin/coupons/${id}`, payload),

  deleteCoupon: (id: string) =>
    apiClient.delete(`/admin/coupons/${id}`),
};
