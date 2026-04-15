import { BilingualField, PaginationParams } from "./common";

export interface Review {
  _id: string;
  product: string | { _id: string; name: BilingualField };
  user: string | { _id: string; firstName?: string; lastName?: string; email?: string };
  order?: string;
  rating: number;
  title?: string;
  comment?: string;
  images: string[];
  isVerifiedPurchase: boolean;
  isApproved: boolean;
  helpfulCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewsQueryParams extends PaginationParams {
  isApproved?: string;
  productId?: string;
}
