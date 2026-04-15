import twoFactorService from '../services/twoFactor.service.js';
import { catchAsync, sendSuccess } from '../utils/helpers.js';

export const setup = catchAsync(async (req, res) => {
  const result = await twoFactorService.generateSetup(req.user._id);
  sendSuccess(res, result);
});

export const enable = catchAsync(async (req, res) => {
  const result = await twoFactorService.verifyAndEnable(req.user._id, req.body.code);
  sendSuccess(res, result);
});

export const disable = catchAsync(async (req, res) => {
  const result = await twoFactorService.disable(req.user._id);
  sendSuccess(res, result);
});

export const regenerateCodes = catchAsync(async (req, res) => {
  const result = await twoFactorService.regenerateRecoveryCodes(req.user._id);
  sendSuccess(res, result);
});

export const getStatus = catchAsync(async (req, res) => {
  const user = req.user;
  sendSuccess(res, {
    enabled: user.twoFactor?.enabled || false,
    enabledAt: user.twoFactor?.enabledAt || null,
  });
});
