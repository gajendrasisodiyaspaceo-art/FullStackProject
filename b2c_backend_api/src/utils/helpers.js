import crypto from 'crypto';

export class AppError extends Error {
  constructor(errorCode, details = []) {
    super(errorCode.message);
    this.code = errorCode.code;
    this.statusCode = errorCode.statusCode;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export const sendSuccess = (res, data, statusCode = 200, meta = null) => {
  const response = { success: true, data };
  if (meta) response.pagination = meta;
  return res.status(statusCode).json(response);
};

export const sendError = (res, code, message, statusCode = 500, details = []) => {
  return res.status(statusCode).json({
    success: false,
    error: { code, message, details },
  });
};

export const generateOtp = (length = 6) => {
  const digits = '0123456789';
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += digits[Math.floor(Math.random() * 10)];
  }
  return otp;
};

export const generateSlug = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
};

export const generateResetToken = () => {
  const token = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  return { token, hashedToken };
};
