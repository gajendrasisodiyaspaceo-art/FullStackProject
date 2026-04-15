import apiClient from "@/lib/api-client";
import { ApiResponse, DashboardStats } from "@/types";

export const dashboardService = {
  getStats: () =>
    apiClient.get<ApiResponse<DashboardStats>>("/admin/users/dashboard"),
};
