import { PaginationParams } from "./common";

export interface ReturnItem {
  orderItem: string;
  quantity: number;
  reason: string;
  notes?: string;
}

export interface ReturnStatusEntry {
  status: string;
  note?: string;
  updatedBy?: string | { _id: string; firstName?: string; lastName?: string };
  createdAt: string;
}

export interface ReturnAddress {
  fullName?: string;
  phone?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
}

export interface ReturnRequest {
  _id: string;
  returnNumber: string;
  order: string | { _id: string; orderNumber: string };
  user: string | { _id: string; firstName?: string; lastName?: string; email?: string };
  items: ReturnItem[];
  status: string;
  statusHistory: ReturnStatusEntry[];
  pickupAddress?: ReturnAddress;
  refundAmount?: number;
  refundMethod?: "original_payment" | "wallet" | "bank_transfer";
  adminNotes?: string;
  customerNotes?: string;
  images: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ReturnsQueryParams extends PaginationParams {
  status?: string;
}

export interface UpdateReturnStatusPayload {
  status: string;
  note?: string;
  refundAmount?: number;
}
