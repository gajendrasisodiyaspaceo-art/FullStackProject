import { BilingualField, PaginationParams } from "./common";

export interface OrderItem {
  _id: string;
  product: string | { _id: string; name: BilingualField };
  variant?: string;
  productName: BilingualField;
  variantAttributes?: Record<string, string>;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  productImage?: string;
}

export interface OrderAddress {
  fullName: string;
  phone: string;
  addressLine1?: string;
  addressLine2?: string;
  city: string;
  state?: string;
  country: string;
  postalCode?: string;
}

export interface OrderStatusEntry {
  status: string;
  note?: string;
  updatedBy?: string | { _id: string; firstName?: string; lastName?: string };
  createdAt: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  user: string | { _id: string; firstName?: string; lastName?: string; email?: string };
  items: OrderItem[];
  shippingAddress: OrderAddress;
  billingAddress?: OrderAddress;
  status: string;
  statusHistory: OrderStatusEntry[];
  paymentMethod: string;
  paymentStatus: string;
  paymentId?: string;
  transactionId?: string;
  subtotal: number;
  discount: number;
  couponCode?: string;
  tax: number;
  shippingFee: number;
  total: number;
  currency: string;
  trackingNumber?: string;
  courierName?: string;
  courierTrackingUrl?: string;
  estimatedDelivery?: string;
  deliveredAt?: string;
  notes?: string;
  isGuestOrder: boolean;
  guestEmail?: string;
  invoiceUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrdersQueryParams extends PaginationParams {
  status?: string;
  paymentStatus?: string;
  search?: string;
}

export interface UpdateOrderStatusPayload {
  status: string;
  note?: string;
}

export interface AddTrackingPayload {
  trackingNumber: string;
  courierName: string;
  courierTrackingUrl?: string;
  estimatedDelivery?: string;
}
