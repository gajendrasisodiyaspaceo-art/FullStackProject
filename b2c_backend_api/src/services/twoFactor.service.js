import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import * as OTPAuth from 'otpauth';
import QRCode from 'qrcode';
import User from '../models/User.js';
import { AppError } from '../utils/helpers.js';
import ERROR_CODES from '../utils/error-codes.js';
import { TWO_FACTOR_TOKEN_EXPIRY, TOTP_WINDOW, RECOVERY_CODE_COUNT } from '../utils/constants.js';

const APP_NAME = 'B2C Admin';

const createTOTP = (secret, email) => {
  return new OTPAuth.TOTP({
    issuer: APP_NAME,
    label: email,
    algorithm: 'SHA1',
    digits: 6,
    period: 30,
    secret: OTPAuth.Secret.fromBase32(secret),
  });
};

const generateRecoveryCodes = (count = RECOVERY_CODE_COUNT) => {
  const codes = [];
  for (let i = 0; i < count; i++) {
    codes.push(crypto.randomBytes(4).toString('hex'));
  }
  return codes;
};

const hashCode = (code) => {
  return crypto.createHash('sha256').update(code).digest('hex');
};

const generateSetup = async (userId) => {
  const user = await User.findById(userId).select('+twoFactor.secret +twoFactor.enabled');
  if (!user) throw new AppError(ERROR_CODES.USER_001);
  if (user.twoFactor?.enabled) throw new AppError(ERROR_CODES.AUTH_016);

  const secret = new OTPAuth.Secret({ size: 20 });
  const totp = new OTPAuth.TOTP({
    issuer: APP_NAME,
    label: user.email,
    algorithm: 'SHA1',
    digits: 6,
    period: 30,
    secret,
  });

  const uri = totp.toString();
  const qrCode = await QRCode.toDataURL(uri);

  user.twoFactor = {
    enabled: false,
    secret: secret.base32,
  };
  await user.save();

  return { qrCode, secret: secret.base32, uri };
};

const verifyAndEnable = async (userId, code) => {
  const user = await User.findById(userId).select('+twoFactor.secret +twoFactor.enabled +twoFactor.recoveryCodes');
  if (!user) throw new AppError(ERROR_CODES.USER_001);
  if (user.twoFactor?.enabled) throw new AppError(ERROR_CODES.AUTH_016);
  if (!user.twoFactor?.secret) throw new AppError(ERROR_CODES.AUTH_017);

  const totp = createTOTP(user.twoFactor.secret, user.email);
  const delta = totp.validate({ token: code, window: TOTP_WINDOW });

  if (delta === null) throw new AppError(ERROR_CODES.AUTH_015);

  const recoveryCodes = generateRecoveryCodes();
  const hashedCodes = recoveryCodes.map(hashCode);

  user.twoFactor.enabled = true;
  user.twoFactor.recoveryCodes = hashedCodes;
  user.twoFactor.enabledAt = new Date();
  await user.save();

  return { recoveryCodes };
};

const verifyCode = async (userId, code) => {
  const user = await User.findById(userId).select('+twoFactor.secret +twoFactor.enabled +twoFactor.recoveryCodes');
  if (!user) throw new AppError(ERROR_CODES.USER_001);
  if (!user.twoFactor?.enabled) throw new AppError(ERROR_CODES.AUTH_017);

  // Try TOTP first (6-digit code)
  if (code.length === 6) {
    const totp = createTOTP(user.twoFactor.secret, user.email);
    const delta = totp.validate({ token: code, window: TOTP_WINDOW });
    if (delta !== null) return true;
  }

  // Try recovery code (8-char hex)
  const hashedInput = hashCode(code);
  const codeIndex = user.twoFactor.recoveryCodes.indexOf(hashedInput);
  if (codeIndex !== -1) {
    user.twoFactor.recoveryCodes.splice(codeIndex, 1);
    await user.save();
    return true;
  }

  throw new AppError(ERROR_CODES.AUTH_015);
};

const generateTwoFactorToken = (userId) => {
  return jwt.sign(
    { userId: userId.toString(), purpose: '2fa' },
    process.env.JWT_2FA_SECRET,
    { expiresIn: TWO_FACTOR_TOKEN_EXPIRY },
  );
};

const verifyTwoFactorToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_2FA_SECRET);
    if (decoded.purpose !== '2fa') throw new Error('Invalid purpose');
    return decoded.userId;
  } catch {
    throw new AppError(ERROR_CODES.AUTH_018);
  }
};

const disable = async (userId) => {
  const user = await User.findById(userId).select('+twoFactor.enabled');
  if (!user) throw new AppError(ERROR_CODES.USER_001);
  if (!user.twoFactor?.enabled) throw new AppError(ERROR_CODES.AUTH_017);

  user.twoFactor = undefined;
  await user.save();

  return { message: '2FA disabled successfully' };
};

const regenerateRecoveryCodes = async (userId) => {
  const user = await User.findById(userId).select('+twoFactor.enabled +twoFactor.recoveryCodes');
  if (!user) throw new AppError(ERROR_CODES.USER_001);
  if (!user.twoFactor?.enabled) throw new AppError(ERROR_CODES.AUTH_017);

  const recoveryCodes = generateRecoveryCodes();
  const hashedCodes = recoveryCodes.map(hashCode);

  user.twoFactor.recoveryCodes = hashedCodes;
  await user.save();

  return { recoveryCodes };
};

export default {
  generateSetup,
  verifyAndEnable,
  verifyCode,
  generateTwoFactorToken,
  verifyTwoFactorToken,
  disable,
  regenerateRecoveryCodes,
};
