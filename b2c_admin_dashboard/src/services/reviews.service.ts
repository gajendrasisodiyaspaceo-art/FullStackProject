import apiClient from "@/lib/api-client";
import { ApiResponse, Review, ReviewsQueryParams } from "@/types";

export const reviewsService = {
  getReviews: (params: ReviewsQueryParams) =>
    apiClient.get<ApiResponse<Review[]>>("/admin/reviews", { params }),

  approveReview: (id: string) =>
    apiClient.put<ApiResponse<Review>>(`/admin/reviews/${id}/approve`),

  deleteReview: (id: string) =>
    apiClient.delete(`/admin/reviews/${id}`),
};
