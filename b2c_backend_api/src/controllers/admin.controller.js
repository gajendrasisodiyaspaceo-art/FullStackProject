import adminService from '../services/admin.service.js';
import { catchAsync, sendSuccess } from '../utils/helpers.js';
import { buildPaginationMeta } from '../utils/pagination.js';

export const getDashboardStats = catchAsync(async (req, res) => {
  const stats = await adminService.getDashboardStats();
  sendSuccess(res, stats);
});

export const getUsers = catchAsync(async (req, res) => {
  const result = await adminService.getUsers(req.query);
  sendSuccess(res, result.users, 200, buildPaginationMeta(result.total, result.page, result.limit));
});

export const getUserById = catchAsync(async (req, res) => {
  const user = await adminService.getUserById(req.params.id);
  sendSuccess(res, user);
});

export const updateUserStatus = catchAsync(async (req, res) => {
  const user = await adminService.updateUserStatus(req.params.id, req.body);
  sendSuccess(res, user);
});

export const updateUserRole = catchAsync(async (req, res) => {
  const user = await adminService.updateUserRole(req.params.id, req.body);
  sendSuccess(res, user);
});
