import returnService from '../services/return.service.js';
import { catchAsync, sendSuccess } from '../utils/helpers.js';
import { buildPaginationMeta } from '../utils/pagination.js';

// Buyer endpoints
export const createReturn = catchAsync(async (req, res) => {
  const returnRequest = await returnService.createReturn(req.user._id, req.body);
  sendSuccess(res, returnRequest, 201);
});

export const getUserReturns = catchAsync(async (req, res) => {
  const result = await returnService.getUserReturns(req.user._id, req.query);
  sendSuccess(res, result.returns, 200, buildPaginationMeta(result.total, result.page, result.limit));
});

export const getReturnByNumber = catchAsync(async (req, res) => {
  const returnRequest = await returnService.getReturnByNumber(req.user._id, req.params.returnNumber);
  sendSuccess(res, returnRequest);
});

// Admin endpoints
export const adminGetAll = catchAsync(async (req, res) => {
  const result = await returnService.adminGetAll(req.query);
  sendSuccess(res, result.returns, 200, buildPaginationMeta(result.total, result.page, result.limit));
});

export const adminGetById = catchAsync(async (req, res) => {
  const returnRequest = await returnService.adminGetById(req.params.id);
  sendSuccess(res, returnRequest);
});

export const adminUpdateStatus = catchAsync(async (req, res) => {
  const returnRequest = await returnService.adminUpdateStatus(req.params.id, req.body, req.user._id);
  sendSuccess(res, returnRequest);
});
