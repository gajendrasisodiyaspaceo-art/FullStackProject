import apiClient from "@/lib/api-client";
import {
  ApiResponse,
  User,
  UsersQueryParams,
  UpdateUserStatusPayload,
  UpdateUserRolePayload,
} from "@/types";

export const usersService = {
  getUsers: (params: UsersQueryParams) =>
    apiClient.get<ApiResponse<User[]>>("/admin/users", { params }),

  getUserById: (id: string) =>
    apiClient.get<ApiResponse<User>>(`/admin/users/${id}`),

  updateUserStatus: (id: string, payload: UpdateUserStatusPayload) =>
    apiClient.put<ApiResponse<User>>(`/admin/users/${id}/status`, payload),

  updateUserRole: (id: string, payload: UpdateUserRolePayload) =>
    apiClient.put<ApiResponse<User>>(`/admin/users/${id}/role`, payload),
};
