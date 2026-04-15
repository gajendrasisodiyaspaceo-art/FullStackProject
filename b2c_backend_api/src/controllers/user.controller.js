import userService from '../services/user.service.js';
import { catchAsync, sendSuccess } from '../utils/helpers.js';

export const getMe = catchAsync(async (req, res) => {
  const user = await userService.getProfile(req.user._id);
  sendSuccess(res, user);
});

export const updateMe = catchAsync(async (req, res) => {
  const user = await userService.updateProfile(req.user._id, req.body);
  sendSuccess(res, user);
});

export const changePassword = catchAsync(async (req, res) => {
  const result = await userService.changePassword(req.user._id, req.body);
  sendSuccess(res, result);
});

export const deleteMe = catchAsync(async (req, res) => {
  const result = await userService.deleteAccount(req.user._id);
  sendSuccess(res, result);
});

export const exportData = catchAsync(async (req, res) => {
  const data = await userService.exportUserData(req.user._id);
  sendSuccess(res, data);
});

export const addAddress = catchAsync(async (req, res) => {
  const address = await userService.addAddress(req.user._id, req.body);
  sendSuccess(res, address, 201);
});

export const getAddresses = catchAsync(async (req, res) => {
  const addresses = await userService.getAddresses(req.user._id);
  sendSuccess(res, addresses);
});

export const updateAddress = catchAsync(async (req, res) => {
  const address = await userService.updateAddress(req.user._id, req.params.id, req.body);
  sendSuccess(res, address);
});

export const deleteAddress = catchAsync(async (req, res) => {
  const result = await userService.deleteAddress(req.user._id, req.params.id);
  sendSuccess(res, result);
});

export const setDefaultAddress = catchAsync(async (req, res) => {
  const address = await userService.setDefaultAddress(req.user._id, req.params.id);
  sendSuccess(res, address);
});

export const updateNotificationPrefs = catchAsync(async (req, res) => {
  const prefs = await userService.updateNotificationPreferences(req.user._id, req.body);
  sendSuccess(res, prefs);
});

export const updateLanguage = catchAsync(async (req, res) => {
  const user = await userService.updateLanguage(req.user._id, req.body.language);
  sendSuccess(res, user);
});

export const registerFcmToken = catchAsync(async (req, res) => {
  const result = await userService.registerFcmToken(req.user._id, req.body.token);
  sendSuccess(res, result);
});

export const deleteFcmToken = catchAsync(async (req, res) => {
  const result = await userService.deleteFcmToken(req.user._id, req.body.token);
  sendSuccess(res, result);
});
