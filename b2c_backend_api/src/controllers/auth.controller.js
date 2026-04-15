import authService from '../services/auth.service.js';
import { catchAsync, sendSuccess } from '../utils/helpers.js';

export const register = catchAsync(async (req, res) => {
  const result = await authService.register(req.body);
  sendSuccess(res, {
    user: result.user,
    accessToken: result.accessToken,
    refreshToken: result.refreshToken,
  }, 201);
});

export const login = catchAsync(async (req, res) => {
  const result = await authService.login(req.body);
  sendSuccess(res, {
    user: result.user,
    accessToken: result.accessToken,
    refreshToken: result.refreshToken,
  });
});

export const socialLogin = catchAsync(async (req, res) => {
  const result = await authService.socialLogin(req.body);
  sendSuccess(res, {
    user: result.user,
    accessToken: result.accessToken,
    refreshToken: result.refreshToken,
  });
});

export const sendOtp = catchAsync(async (req, res) => {
  const result = await authService.sendOtp(req.body);
  sendSuccess(res, result);
});

export const verifyOtp = catchAsync(async (req, res) => {
  const result = await authService.verifyOtp(req.body);
  sendSuccess(res, result);
});

export const forgotPassword = catchAsync(async (req, res) => {
  const result = await authService.forgotPassword(req.body);
  sendSuccess(res, result);
});

export const resetPassword = catchAsync(async (req, res) => {
  const result = await authService.resetPassword(req.body);
  sendSuccess(res, result);
});

export const refreshToken = catchAsync(async (req, res) => {
  const result = await authService.refreshToken(req.body);
  sendSuccess(res, result);
});

export const logout = catchAsync(async (req, res) => {
  const result = await authService.logout(req.user._id, req.body.refreshToken);
  sendSuccess(res, result);
});

export const adminLogin = catchAsync(async (req, res) => {
  const result = await authService.adminLogin(req.body);
  if (result.twoFactorRequired) {
    return sendSuccess(res, {
      twoFactorRequired: true,
      twoFactorToken: result.twoFactorToken,
    });
  }
  sendSuccess(res, {
    user: result.user,
    accessToken: result.accessToken,
    refreshToken: result.refreshToken,
  });
});

export const adminVerify2FA = catchAsync(async (req, res) => {
  const result = await authService.adminVerify2FA(req.body);
  sendSuccess(res, {
    user: result.user,
    accessToken: result.accessToken,
    refreshToken: result.refreshToken,
  });
});
