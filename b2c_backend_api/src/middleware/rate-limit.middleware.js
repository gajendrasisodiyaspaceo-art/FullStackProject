import rateLimit from 'express-rate-limit';

const isTest = process.env.NODE_ENV === 'test';
const noop = (req, res, next) => next();

export const generalLimiter = isTest ? noop : rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'GEN_003',
      message: 'Too many requests. Please try again later',
      details: [],
    },
  },
});

export const authLimiter = isTest ? noop : rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'GEN_003',
      message: 'Too many authentication attempts. Please try again later',
      details: [],
    },
  },
});
