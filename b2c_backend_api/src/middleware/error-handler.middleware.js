import { AppError } from '../utils/helpers.js';
import ERROR_CODES from '../utils/error-codes.js';
import logger from '../utils/logger.js';

const errorHandler = (err, req, res, _next) => {
  let error = { ...err, message: err.message, stack: err.stack };

  // AppError (our custom errors)
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
      },
    });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return res.status(400).json({
      success: false,
      error: {
        code: ERROR_CODES.VAL_001.code,
        message: ERROR_CODES.VAL_001.message,
        details,
      },
    });
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(409).json({
      success: false,
      error: {
        code: 'DUPLICATE_KEY',
        message: `${field} already exists`,
        details: [{ field, message: `This ${field} is already registered` }],
      },
    });
  }

  // Mongoose cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_ID',
        message: `Invalid ${err.path}: ${err.value}`,
        details: [],
      },
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      error: {
        code: ERROR_CODES.AUTH_006.code,
        message: ERROR_CODES.AUTH_006.message,
        details: [],
      },
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      error: {
        code: ERROR_CODES.AUTH_006.code,
        message: 'Token has expired',
        details: [],
      },
    });
  }

  // Zod validation error
  if (err.name === 'ZodError') {
    const details = err.issues.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    return res.status(400).json({
      success: false,
      error: {
        code: ERROR_CODES.VAL_001.code,
        message: ERROR_CODES.VAL_001.message,
        details,
      },
    });
  }

  // Default server error
  logger.error('Unhandled error:', error);
  return res.status(500).json({
    success: false,
    error: {
      code: ERROR_CODES.GEN_001.code,
      message: process.env.NODE_ENV === 'production'
        ? ERROR_CODES.GEN_001.message
        : err.message,
      details: [],
    },
  });
};

export default errorHandler;
