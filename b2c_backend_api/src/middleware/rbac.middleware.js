import { AppError } from '../utils/helpers.js';
import ERROR_CODES from '../utils/error-codes.js';

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError(ERROR_CODES.AUTH_012));
    }
    if (!roles.includes(req.user.role)) {
      return next(new AppError(ERROR_CODES.AUTH_013));
    }
    next();
  };
};
