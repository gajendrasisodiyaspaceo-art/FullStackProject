export const ROLES = {
  BUYER: 'buyer',
  ADMIN: 'admin',
  SUPER_ADMIN: 'super_admin',
};

export const AUTH_PROVIDERS = {
  EMAIL: 'email',
  GOOGLE: 'google',
  APPLE: 'apple',
  PHONE: 'phone',
};

export const ORDER_STATUSES = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  OUT_FOR_DELIVERY: 'out_for_delivery',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
  RETURNED: 'returned',
  REFUNDED: 'refunded',
};

export const PAYMENT_METHODS = {
  CREDIT_CARD: 'credit_card',
  DEBIT_CARD: 'debit_card',
  APPLE_PAY: 'apple_pay',
  MADA: 'mada',
  COD: 'cash_on_delivery',
  WALLET: 'wallet',
  STC_PAY: 'stc_pay',
  TABBY: 'tabby',
  TAMARA: 'tamara',
};

export const PAYMENT_STATUSES = {
  PENDING: 'pending',
  PAID: 'paid',
  FAILED: 'failed',
  REFUNDED: 'refunded',
  PARTIALLY_REFUNDED: 'partially_refunded',
};

export const COUPON_TYPES = {
  PERCENTAGE: 'percentage',
  FIXED: 'fixed',
  FREE_SHIPPING: 'free_shipping',
};

export const OTP_TYPES = {
  REGISTRATION: 'registration',
  LOGIN: 'login',
  PASSWORD_RESET: 'password_reset',
  PHONE_VERIFICATION: 'phone_verification',
};

export const LANGUAGES = {
  EN: 'en',
  AR: 'ar',
};

export const RETURN_STATUSES = {
  REQUESTED: 'requested',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  PICKED_UP: 'picked_up',
  RECEIVED: 'received',
  REFUND_INITIATED: 'refund_initiated',
  COMPLETED: 'completed',
};

export const RETURN_REASONS = {
  DEFECTIVE: 'defective',
  WRONG_ITEM: 'wrong_item',
  NOT_AS_DESCRIBED: 'not_as_described',
  CHANGED_MIND: 'changed_mind',
  SIZE_FIT: 'size_fit',
  OTHER: 'other',
};

export const OTP_EXPIRY_MINUTES = 5;
export const MAX_LOGIN_ATTEMPTS = 5;
export const LOCK_DURATION_MINUTES = 30;

export const TWO_FACTOR_TOKEN_EXPIRY = '5m';
export const TOTP_WINDOW = 1;
export const RECOVERY_CODE_COUNT = 10;
