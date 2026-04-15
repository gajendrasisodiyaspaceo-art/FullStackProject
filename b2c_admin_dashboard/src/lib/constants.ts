export const ROLES = {
  BUYER: "buyer",
  ADMIN: "admin",
  SUPER_ADMIN: "super_admin",
} as const;

export const AUTH_PROVIDERS = {
  EMAIL: "email",
  GOOGLE: "google",
  APPLE: "apple",
  PHONE: "phone",
} as const;

export const ORDER_STATUSES = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  PROCESSING: "processing",
  SHIPPED: "shipped",
  OUT_FOR_DELIVERY: "out_for_delivery",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
  RETURNED: "returned",
  REFUNDED: "refunded",
} as const;

export const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
  returned: "Returned",
  refunded: "Refunded",
};

export const ORDER_STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  confirmed: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  processing: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300",
  shipped: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
  out_for_delivery: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
  delivered: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  returned: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
  refunded: "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-300",
};

export const VALID_ORDER_TRANSITIONS: Record<string, string[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["out_for_delivery", "delivered"],
  out_for_delivery: ["delivered"],
  delivered: ["returned"],
  returned: ["refunded"],
};

export const PAYMENT_METHODS = {
  CREDIT_CARD: "credit_card",
  DEBIT_CARD: "debit_card",
  APPLE_PAY: "apple_pay",
  MADA: "mada",
  COD: "cash_on_delivery",
  WALLET: "wallet",
  STC_PAY: "stc_pay",
  TABBY: "tabby",
  TAMARA: "tamara",
} as const;

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  credit_card: "Credit Card",
  debit_card: "Debit Card",
  apple_pay: "Apple Pay",
  mada: "Mada",
  cash_on_delivery: "Cash on Delivery",
  wallet: "Wallet",
  stc_pay: "STC Pay",
  tabby: "Tabby",
  tamara: "Tamara",
};

export const PAYMENT_STATUSES = {
  PENDING: "pending",
  PAID: "paid",
  FAILED: "failed",
  REFUNDED: "refunded",
  PARTIALLY_REFUNDED: "partially_refunded",
} as const;

export const COUPON_TYPES = {
  PERCENTAGE: "percentage",
  FIXED: "fixed",
  FREE_SHIPPING: "free_shipping",
} as const;

export const COUPON_TYPE_LABELS: Record<string, string> = {
  percentage: "Percentage",
  fixed: "Fixed Amount",
  free_shipping: "Free Shipping",
};

export const RETURN_STATUSES = {
  REQUESTED: "requested",
  APPROVED: "approved",
  REJECTED: "rejected",
  PICKED_UP: "picked_up",
  RECEIVED: "received",
  REFUND_INITIATED: "refund_initiated",
  COMPLETED: "completed",
} as const;

export const RETURN_STATUS_LABELS: Record<string, string> = {
  requested: "Requested",
  approved: "Approved",
  rejected: "Rejected",
  picked_up: "Picked Up",
  received: "Received",
  refund_initiated: "Refund Initiated",
  completed: "Completed",
};

export const RETURN_STATUS_COLORS: Record<string, string> = {
  requested: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  approved: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
  picked_up: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  received: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300",
  refund_initiated: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
  completed: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300",
};

export const VALID_RETURN_TRANSITIONS: Record<string, string[]> = {
  requested: ["approved", "rejected"],
  approved: ["picked_up"],
  picked_up: ["received"],
  received: ["refund_initiated"],
  refund_initiated: ["completed"],
};

export const RETURN_REASONS = {
  DEFECTIVE: "defective",
  WRONG_ITEM: "wrong_item",
  NOT_AS_DESCRIBED: "not_as_described",
  CHANGED_MIND: "changed_mind",
  SIZE_FIT: "size_fit",
  OTHER: "other",
} as const;

export const RETURN_REASON_LABELS: Record<string, string> = {
  defective: "Defective",
  wrong_item: "Wrong Item",
  not_as_described: "Not as Described",
  changed_mind: "Changed Mind",
  size_fit: "Size/Fit Issue",
  other: "Other",
};

export const LANGUAGES = {
  EN: "en",
  AR: "ar",
} as const;

export const REFUND_METHODS = {
  ORIGINAL_PAYMENT: "original_payment",
  WALLET: "wallet",
  BANK_TRANSFER: "bank_transfer",
} as const;
