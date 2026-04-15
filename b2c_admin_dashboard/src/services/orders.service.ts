import apiClient from "@/lib/api-client";
import {
  ApiResponse,
  Order,
  OrdersQueryParams,
  UpdateOrderStatusPayload,
  AddTrackingPayload,
} from "@/types";

export const ordersService = {
  getOrders: (params: OrdersQueryParams) =>
    apiClient.get<ApiResponse<Order[]>>("/admin/orders", { params }),

  getOrderById: (id: string) =>
    apiClient.get<ApiResponse<Order>>(`/admin/orders/${id}`),

  updateOrderStatus: (id: string, payload: UpdateOrderStatusPayload) =>
    apiClient.put<ApiResponse<Order>>(`/admin/orders/${id}/status`, payload),

  addTracking: (id: string, payload: AddTrackingPayload) =>
    apiClient.put<ApiResponse<Order>>(`/admin/orders/${id}/tracking`, payload),
};
