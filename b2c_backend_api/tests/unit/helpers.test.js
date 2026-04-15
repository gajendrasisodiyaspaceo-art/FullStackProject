import { jest } from '@jest/globals';
import { AppError, generateOtp, generateSlug, sendSuccess, generateResetToken } from '../../src/utils/helpers.js';
import ERROR_CODES from '../../src/utils/error-codes.js';

describe('Helpers', () => {
  describe('AppError', () => {
    it('should create an error with code and statusCode', () => {
      const error = new AppError(ERROR_CODES.AUTH_001);
      expect(error.message).toBe('Invalid credentials');
      expect(error.code).toBe('AUTH_001');
      expect(error.statusCode).toBe(401);
      expect(error.isOperational).toBe(true);
    });

    it('should include details array', () => {
      const details = [{ field: 'email', message: 'required' }];
      const error = new AppError(ERROR_CODES.VAL_001, details);
      expect(error.details).toEqual(details);
    });
  });

  describe('generateOtp', () => {
    it('should generate a 6-digit OTP by default', () => {
      const otp = generateOtp();
      expect(otp).toHaveLength(6);
      expect(/^\d{6}$/.test(otp)).toBe(true);
    });

    it('should generate OTP of specified length', () => {
      const otp = generateOtp(4);
      expect(otp).toHaveLength(4);
      expect(/^\d{4}$/.test(otp)).toBe(true);
    });
  });

  describe('generateSlug', () => {
    it('should convert text to slug', () => {
      expect(generateSlug('Hello World')).toBe('hello-world');
    });

    it('should remove special characters', () => {
      expect(generateSlug('Hello! @World#')).toBe('hello-world');
    });

    it('should handle multiple spaces', () => {
      expect(generateSlug('Hello   World')).toBe('hello-world');
    });

    it('should trim dashes', () => {
      expect(generateSlug('  Hello World  ')).toBe('hello-world');
    });
  });

  describe('generateResetToken', () => {
    it('should return token and hashed token', () => {
      const { token, hashedToken } = generateResetToken();
      expect(token).toBeTruthy();
      expect(hashedToken).toBeTruthy();
      expect(token).not.toBe(hashedToken);
    });

    it('should generate unique tokens', () => {
      const token1 = generateResetToken();
      const token2 = generateResetToken();
      expect(token1.token).not.toBe(token2.token);
    });
  });

  describe('sendSuccess', () => {
    it('should format success response', () => {
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };

      sendSuccess(res, { id: 1 }, 200, { page: 1 });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: { id: 1 },
        meta: { page: 1 },
      });
    });
  });
});
