const ERROR_CODES = {
  // Auth errors
  AUTH_001: { code: 'AUTH_001', message: 'Invalid credentials', statusCode: 401 },
  AUTH_002: { code: 'AUTH_002', message: 'Account is locked. Try again later', statusCode: 423 },
  AUTH_003: { code: 'AUTH_003', message: 'Email already registered', statusCode: 409 },
  AUTH_004: { code: 'AUTH_004', message: 'Phone already registered', statusCode: 409 },
  AUTH_005: { code: 'AUTH_005', message: 'Invalid or expired OTP', statusCode: 400 },
  AUTH_006: { code: 'AUTH_006', message: 'Invalid or expired token', statusCode: 401 },
  AUTH_007: { code: 'AUTH_007', message: 'Email not verified', statusCode: 403 },
  AUTH_008: { code: 'AUTH_008', message: 'Phone not verified', statusCode: 403 },
  AUTH_009: { code: 'AUTH_009', message: 'Social login failed', statusCode: 401 },
  AUTH_010: { code: 'AUTH_010', message: 'Refresh token is required', statusCode: 400 },
  AUTH_011: { code: 'AUTH_011', message: 'Account is deactivated', statusCode: 403 },
  AUTH_012: { code: 'AUTH_012', message: 'Unauthorized access', statusCode: 401 },
  AUTH_013: { code: 'AUTH_013', message: 'Insufficient permissions', statusCode: 403 },
  AUTH_014: { code: 'AUTH_014', message: '2FA verification required', statusCode: 403 },
  AUTH_015: { code: 'AUTH_015', message: 'Invalid 2FA code', statusCode: 401 },
  AUTH_016: { code: 'AUTH_016', message: '2FA is already enabled', statusCode: 409 },
  AUTH_017: { code: 'AUTH_017', message: '2FA is not enabled', statusCode: 400 },
  AUTH_018: { code: 'AUTH_018', message: 'Invalid or expired 2FA token', statusCode: 401 },

  // User errors
  USER_001: { code: 'USER_001', message: 'User not found', statusCode: 404 },
  USER_002: { code: 'USER_002', message: 'Invalid current password', statusCode: 400 },
  USER_003: { code: 'USER_003', message: 'Address not found', statusCode: 404 },
  USER_004: { code: 'USER_004', message: 'Maximum addresses limit reached', statusCode: 400 },
  USER_005: { code: 'USER_005', message: 'Cannot delete default address', statusCode: 400 },

  // Validation errors
  VAL_001: { code: 'VAL_001', message: 'Validation failed', statusCode: 400 },

  // Cart errors
  CART_001: { code: 'CART_001', message: 'Cart not found', statusCode: 404 },
  CART_002: { code: 'CART_002', message: 'Product not available', statusCode: 400 },
  CART_003: { code: 'CART_003', message: 'Insufficient stock', statusCode: 400 },
  CART_004: { code: 'CART_004', message: 'Cart is empty', statusCode: 400 },

  // Wishlist errors
  WISH_001: { code: 'WISH_001', message: 'Already in wishlist', statusCode: 409 },
  WISH_002: { code: 'WISH_002', message: 'Not in wishlist', statusCode: 404 },

  // Coupon errors
  COUPON_001: { code: 'COUPON_001', message: 'Invalid coupon', statusCode: 400 },
  COUPON_002: { code: 'COUPON_002', message: 'Coupon expired', statusCode: 400 },
  COUPON_003: { code: 'COUPON_003', message: 'Coupon usage limit reached', statusCode: 400 },
  COUPON_004: { code: 'COUPON_004', message: 'Minimum order amount not met', statusCode: 400 },
  COUPON_005: { code: 'COUPON_005', message: 'Coupon not found', statusCode: 404 },

  // Order errors
  ORDER_001: { code: 'ORDER_001', message: 'Order not found', statusCode: 404 },
  ORDER_002: { code: 'ORDER_002', message: 'Order cannot be cancelled', statusCode: 400 },
  ORDER_003: { code: 'ORDER_003', message: 'Invalid status transition', statusCode: 400 },

  // Payment errors
  PAY_001: { code: 'PAY_001', message: 'Payment initiation failed', statusCode: 400 },
  PAY_002: { code: 'PAY_002', message: 'Payment verification failed', statusCode: 400 },
  PAY_003: { code: 'PAY_003', message: 'Invalid payment method', statusCode: 400 },

  // Return errors
  RETURN_001: { code: 'RETURN_001', message: 'Return request not found', statusCode: 404 },
  RETURN_002: { code: 'RETURN_002', message: 'Order not eligible for return', statusCode: 400 },
  RETURN_003: { code: 'RETURN_003', message: 'Return window expired', statusCode: 400 },
  RETURN_004: { code: 'RETURN_004', message: 'Invalid return status transition', statusCode: 400 },

  // General errors
  GEN_001: { code: 'GEN_001', message: 'Internal server error', statusCode: 500 },
  GEN_002: { code: 'GEN_002', message: 'Resource not found', statusCode: 404 },
  GEN_003: { code: 'GEN_003', message: 'Too many requests. Please try again later', statusCode: 429 },
};

export default ERROR_CODES;
