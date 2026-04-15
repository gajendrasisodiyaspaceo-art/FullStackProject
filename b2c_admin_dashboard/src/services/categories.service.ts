import apiClient from "@/lib/api-client";
import {
  ApiResponse,
  Category,
  CreateCategoryPayload,
  UpdateCategoryPayload,
  ReorderCategoryPayload,
} from "@/types";

export const categoriesService = {
  getCategories: () =>
    apiClient.get<ApiResponse<Category[]>>("/admin/categories"),

  createCategory: (payload: CreateCategoryPayload) =>
    apiClient.post<ApiResponse<Category>>("/admin/categories", payload),

  updateCategory: (id: string, payload: UpdateCategoryPayload) =>
    apiClient.put<ApiResponse<Category>>(`/admin/categories/${id}`, payload),

  deleteCategory: (id: string) =>
    apiClient.delete(`/admin/categories/${id}`),

  reorderCategories: (payload: ReorderCategoryPayload) =>
    apiClient.put("/admin/categories/reorder", payload),
};
