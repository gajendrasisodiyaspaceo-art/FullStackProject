import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';
import { AppError, generateOtp, generateResetToken } from '../utils/helpers.js';
import ERROR_CODES from '../utils/error-codes.js';
import { OTP_EXPIRY_MINUTES } from '../utils/constants.js';
import smsService from './sms.service.js';
import emailService from './email.service.js';
import logger from '../utils/logger.js';
import twoFactorService from './twoFactor.service.js';
import notificationService from './notification.service.js';

const generateTokenPair = (userId) => {
  const jti = crypto.randomUUID();
  const accessToken = jwt.sign(
    { userId },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m', jwtid: jti },
  );
  const refreshToken = jwt.sign(
    { userId },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d', jwtid: jti },
  );
  return { accessToken, refreshToken };
};

const register = async (data) => {
  const { email, phone, password, firstName, lastName, preferredLanguage } = data;

  const existingEmail = await User.findOne({ email });
  if (existingEmail) throw new AppError(ERROR_CODES.AUTH_003);

  if (phone) {
    const existingPhone = await User.findOne({ phone });
    if (existingPhone) throw new AppError(ERROR_CODES.AUTH_004);
  }

  const user = await User.create({
    email,
    phone,
    password,
    firstName,
    lastName,
    preferredLanguage,
  });

  const tokens = generateTokenPair(user._id);
  user.refreshTokens.push(tokens.refreshToken);
  await user.save();

  notificationService.notifyWelcome(user._id).catch(() => {});

  return { user, ...tokens };
};

const login = async ({ email, phone, password }) => {
  const query = email ? { email } : { phone };
  const user = await User.findOne(query).select('+password');

  if (!user) throw new AppError(ERROR_CODES.AUTH_001);

  if (user.isLocked()) throw new AppError(ERROR_CODES.AUTH_002);

  if (!user.isActive) throw new AppError(ERROR_CODES.AUTH_011);

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    await user.incrementLoginAttempts();
    throw new AppError(ERROR_CODES.AUTH_001);
  }

  await user.resetLoginAttempts();
  user.lastLoginAt = new Date();

  const tokens = generateTokenPair(user._id);
  user.refreshTokens.push(tokens.refreshToken);
  await user.save();

  return { user, ...tokens };
};

const socialLogin = async ({ provider, idToken }) => {
  try {
    const initFirebase = (await import('../config/firebase.js')).default;
    const admin = initFirebase();

    if (!admin.apps?.length) {
      throw new AppError(ERROR_CODES.AUTH_009);
    }

    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const { uid, email, name, picture } = decodedToken;

    let isNewUser = false;
    let user = await User.findOne({
      $or: [{ socialId: uid }, ...(email ? [{ email }] : [])],
    });

    if (!user) {
      isNewUser = true;
      const nameParts = (name || '').split(' ');
      user = await User.create({
        email,
        socialId: uid,
        authProvider: provider,
        firstName: nameParts[0] || '',
        lastName: nameParts.slice(1).join(' ') || '',
        avatar: picture,
        isEmailVerified: !!email,
      });
    }

    if (!user.isActive) throw new AppError(ERROR_CODES.AUTH_011);

    const tokens = generateTokenPair(user._id);
    user.refreshTokens.push(tokens.refreshToken);
    user.lastLoginAt = new Date();
    await user.save();

    if (isNewUser) {
      notificationService.notifyWelcome(user._id).catch(() => {});
    }

    return { user, ...tokens };
  } catch (error) {
    if (error instanceof AppError) throw error;
    logger.error('Social login error:', error);
    throw new AppError(ERROR_CODES.AUTH_009);
  }
};

const sendOtp = async ({ phone, type }) => {
  let user = await User.findOne({ phone });

  if (!user && type === 'registration') {
    // For registration, user might not exist yet — just send OTP
    // The actual user creation happens during register
  } else if (!user) {
    throw new AppError(ERROR_CODES.USER_001);
  }

  const otp = generateOtp();
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  if (user) {
    user.otp = { code: otp, type, expiresAt, attempts: 0 };
    await user.save();
  }

  await smsService.sendOtp(phone, otp);

  return { message: 'OTP sent successfully', expiresIn: OTP_EXPIRY_MINUTES * 60 };
};

const verifyOtp = async ({ phone, otp }) => {
  const user = await User.findOne({ phone }).select('+otp');
  if (!user) throw new AppError(ERROR_CODES.USER_001);

  if (
    !user.otp?.code ||
    user.otp.code !== otp ||
    user.otp.expiresAt < new Date()
  ) {
    if (user.otp) {
      user.otp.attempts = (user.otp.attempts || 0) + 1;
      await user.save();
    }
    throw new AppError(ERROR_CODES.AUTH_005);
  }

  user.isPhoneVerified = true;
  user.otp = undefined;
  await user.save();

  return { message: 'Phone verified successfully' };
};

const forgotPassword = async ({ email }) => {
  const user = await User.findOne({ email });
  if (!user) throw new AppError(ERROR_CODES.USER_001);

  const { token, hashedToken } = generateResetToken();
  user.passwordResetToken = hashedToken;
  user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
  await user.save();

  try {
    await emailService.sendPasswordReset(email, token);
  } catch (error) {
    logger.error(`[Auth] Failed to send password reset email to ${email}: ${error.message}`);
    throw new AppError({ ...ERROR_CODES.GEN_001, message: 'Failed to send reset email. Please try again.' });
  }

  return { message: 'Password reset email sent' };
};

const resetPassword = async ({ token, password }) => {
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });

  if (!user) throw new AppError(ERROR_CODES.AUTH_006);

  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  user.refreshTokens = [];
  await user.save();

  return { message: 'Password reset successful' };
};

const refreshTokenFn = async ({ refreshToken }) => {
  if (!refreshToken) throw new AppError(ERROR_CODES.AUTH_010);

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch {
    throw new AppError(ERROR_CODES.AUTH_006);
  }

  const user = await User.findById(decoded.userId);
  if (!user) throw new AppError(ERROR_CODES.USER_001);

  if (!user.refreshTokens.includes(refreshToken)) {
    // Token reuse detected — clear all tokens
    user.refreshTokens = [];
    await user.save();
    throw new AppError(ERROR_CODES.AUTH_006);
  }

  // Rotate refresh token
  user.refreshTokens = user.refreshTokens.filter((t) => t !== refreshToken);
  const tokens = generateTokenPair(user._id);
  user.refreshTokens.push(tokens.refreshToken);
  await user.save();

  return tokens;
};

const logout = async (userId, refreshToken) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError(ERROR_CODES.USER_001);

  if (refreshToken) {
    user.refreshTokens = user.refreshTokens.filter((t) => t !== refreshToken);
  } else {
    user.refreshTokens = [];
  }
  await user.save();

  return { message: 'Logged out successfully' };
};

const adminLogin = async ({ email, password }) => {
  const user = await User.findOne({ email, role: { $in: ['admin', 'super_admin'] } }).select('+password +twoFactor.enabled');

  if (!user) throw new AppError(ERROR_CODES.AUTH_001);
  if (user.isLocked()) throw new AppError(ERROR_CODES.AUTH_002);
  if (!user.isActive) throw new AppError(ERROR_CODES.AUTH_011);

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    await user.incrementLoginAttempts();
    throw new AppError(ERROR_CODES.AUTH_001);
  }

  await user.resetLoginAttempts();

  if (user.twoFactor?.enabled) {
    const twoFactorToken = twoFactorService.generateTwoFactorToken(user._id);
    return { twoFactorRequired: true, twoFactorToken };
  }

  user.lastLoginAt = new Date();

  const tokens = generateTokenPair(user._id);
  user.refreshTokens.push(tokens.refreshToken);
  await user.save();

  return { user, ...tokens };
};

const adminVerify2FA = async ({ twoFactorToken, code }) => {
  const userId = twoFactorService.verifyTwoFactorToken(twoFactorToken);
  await twoFactorService.verifyCode(userId, code);

  const user = await User.findById(userId);
  if (!user) throw new AppError(ERROR_CODES.USER_001);

  user.lastLoginAt = new Date();
  const tokens = generateTokenPair(user._id);
  user.refreshTokens.push(tokens.refreshToken);
  await user.save();

  return { user, ...tokens };
};

export default {
  register,
  login,
  socialLogin,
  sendOtp,
  verifyOtp,
  forgotPassword,
  resetPassword,
  refreshToken: refreshTokenFn,
  logout,
  adminLogin,
  adminVerify2FA,
};
