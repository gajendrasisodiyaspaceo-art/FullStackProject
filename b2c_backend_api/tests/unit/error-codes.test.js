import { jest } from '@jest/globals';
import ERROR_CODES from '../../src/utils/error-codes.js';
import { AppError } from '../../src/utils/helpers.js';

describe('Error Codes', () => {
  const allCodes = Object.entries(ERROR_CODES);

  it('should have required fields on all error codes', () => {
    for (const [key, value] of allCodes) {
      expect(value).toHaveProperty('code');
      expect(value).toHaveProperty('message');
      expect(value).toHaveProperty('statusCode');
      expect(typeof value.code).toBe('string');
      expect(typeof value.message).toBe('string');
      expect(typeof value.statusCode).toBe('number');
    }
  });

  it('should have valid HTTP status codes', () => {
    const validStatusCodes = [400, 401, 403, 404, 409, 423, 429, 500];
    for (const [key, value] of allCodes) {
      expect(validStatusCodes).toContain(value.statusCode);
    }
  });

  it('should have no duplicate error codes', () => {
    const codes = allCodes.map(([, v]) => v.code);
    const uniqueCodes = new Set(codes);
    expect(uniqueCodes.size).toBe(codes.length);
  });

  it('should match key names with code values', () => {
    for (const [key, value] of allCodes) {
      expect(value.code).toBe(key);
    }
  });

  it('should create AppError from error code correctly', () => {
    const error = new AppError(ERROR_CODES.AUTH_001);
    expect(error.code).toBe('AUTH_001');
    expect(error.statusCode).toBe(401);
    expect(error.message).toBe('Invalid credentials');
    expect(error.isOperational).toBe(true);
  });

  it('should have all expected error code groups', () => {
    const groups = ['AUTH', 'USER', 'VAL', 'CART', 'WISH', 'COUPON', 'ORDER', 'PAY', 'RETURN', 'GEN'];
    for (const group of groups) {
      const groupCodes = allCodes.filter(([key]) => key.startsWith(group));
      expect(groupCodes.length).toBeGreaterThan(0);
    }
  });
});
