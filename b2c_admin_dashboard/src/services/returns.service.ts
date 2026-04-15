import apiClient from "@/lib/api-client";
import {
  ApiResponse,
  ReturnRequest,
  ReturnsQueryParams,
  UpdateReturnStatusPayload,
} from "@/types";

export const returnsService = {
  getReturns: (params: ReturnsQueryParams) =>
    apiClient.get<ApiResponse<ReturnRequest[]>>("/admin/returns", { params }),

  getReturnById: (id: string) =>
    apiClient.get<ApiResponse<ReturnRequest>>(`/admin/returns/${id}`),

  updateReturnStatus: (id: string, payload: UpdateReturnStatusPayload) =>
    apiClient.put<ApiResponse<ReturnRequest>>(
      `/admin/returns/${id}/status`,
      payload
    ),
};
