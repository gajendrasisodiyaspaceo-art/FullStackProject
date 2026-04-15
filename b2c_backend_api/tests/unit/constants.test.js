import { jest } from '@jest/globals';
import {
  ROLES,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  RETURN_STATUSES,
  RETURN_REASONS,
  COUPON_TYPES,
  LANGUAGES,
  AUTH_PROVIDERS,
  OTP_TYPES,
} from '../../src/utils/constants.js';

const checkNoDuplicates = (obj) => {
  const values = Object.values(obj);
  const unique = new Set(values);
  return unique.size === values.length;
};

describe('Constants', () => {
  describe('ROLES', () => {
    it('should have buyer, admin, super_admin', () => {
      expect(ROLES.BUYER).toBe('buyer');
      expect(ROLES.ADMIN).toBe('admin');
      expect(ROLES.SUPER_ADMIN).toBe('super_admin');
    });

    it('should have no duplicate values', () => {
      expect(checkNoDuplicates(ROLES)).toBe(true);
    });
  });

  describe('ORDER_STATUSES', () => {
    it('should have all expected statuses', () => {
      const expected = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'returned', 'refunded'];
      const values = Object.values(ORDER_STATUSES);
      for (const status of expected) {
        expect(values).toContain(status);
      }
    });

    it('should have no duplicate values', () => {
      expect(checkNoDuplicates(ORDER_STATUSES)).toBe(true);
    });
  });

  describe('PAYMENT_METHODS', () => {
    it('should have all expected methods', () => {
      const expected = ['credit_card', 'debit_card', 'apple_pay', 'mada', 'cash_on_delivery', 'wallet', 'stc_pay', 'tabby', 'tamara'];
      const values = Object.values(PAYMENT_METHODS);
      for (const method of expected) {
        expect(values).toContain(method);
      }
    });

    it('should have no duplicate values', () => {
      expect(checkNoDuplicates(PAYMENT_METHODS)).toBe(true);
    });
  });

  describe('RETURN_STATUSES', () => {
    it('should have all expected statuses', () => {
      const expected = ['requested', 'approved', 'rejected', 'picked_up', 'received', 'refund_initiated', 'completed'];
      const values = Object.values(RETURN_STATUSES);
      for (const status of expected) {
        expect(values).toContain(status);
      }
    });

    it('should have no duplicate values', () => {
      expect(checkNoDuplicates(RETURN_STATUSES)).toBe(true);
    });
  });

  describe('PAYMENT_STATUSES', () => {
    it('should have all expected statuses', () => {
      const expected = ['pending', 'paid', 'failed', 'refunded', 'partially_refunded'];
      const values = Object.values(PAYMENT_STATUSES);
      for (const status of expected) {
        expect(values).toContain(status);
      }
    });

    it('should have no duplicate values', () => {
      expect(checkNoDuplicates(PAYMENT_STATUSES)).toBe(true);
    });
  });

  describe('COUPON_TYPES', () => {
    it('should have percentage, fixed, free_shipping', () => {
      expect(COUPON_TYPES.PERCENTAGE).toBe('percentage');
      expect(COUPON_TYPES.FIXED).toBe('fixed');
      expect(COUPON_TYPES.FREE_SHIPPING).toBe('free_shipping');
    });

    it('should have no duplicate values', () => {
      expect(checkNoDuplicates(COUPON_TYPES)).toBe(true);
    });
  });
});
