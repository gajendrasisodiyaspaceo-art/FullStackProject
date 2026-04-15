import apiClient from "@/lib/api-client";
import {
  ApiResponse,
  Product,
  ProductVariant,
  ProductsQueryParams,
  CreateProductPayload,
  UpdateProductPayload,
  CreateVariantPayload,
  UpdateVariantPayload,
} from "@/types";

export const productsService = {
  getProducts: (params: ProductsQueryParams) =>
    apiClient.get<ApiResponse<Product[]>>("/admin/products", { params }),

  getProductById: (id: string) =>
    apiClient.get<ApiResponse<Product>>(`/admin/products/${id}`),

  createProduct: (payload: CreateProductPayload) =>
    apiClient.post<ApiResponse<Product>>("/admin/products", payload),

  updateProduct: (id: string, payload: UpdateProductPayload) =>
    apiClient.put<ApiResponse<Product>>(`/admin/products/${id}`, payload),

  deleteProduct: (id: string) =>
    apiClient.delete(`/admin/products/${id}`),

  publishProduct: (id: string) =>
    apiClient.put<ApiResponse<Product>>(`/admin/products/${id}/publish`),

  // Variants
  addVariant: (productId: string, payload: CreateVariantPayload) =>
    apiClient.post<ApiResponse<ProductVariant>>(
      `/admin/products/${productId}/variants`,
      payload
    ),

  updateVariant: (
    productId: string,
    variantId: string,
    payload: UpdateVariantPayload
  ) =>
    apiClient.put<ApiResponse<ProductVariant>>(
      `/admin/products/${productId}/variants/${variantId}`,
      payload
    ),

  deleteVariant: (productId: string, variantId: string) =>
    apiClient.delete(
      `/admin/products/${productId}/variants/${variantId}`
    ),

  // Images
  uploadImages: (productId: string, formData: FormData) =>
    apiClient.post<ApiResponse<Product>>(
      `/admin/products/${productId}/images`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    ),

  deleteImage: (productId: string, imageId: string) =>
    apiClient.delete(`/admin/products/${productId}/images/${imageId}`),
};
