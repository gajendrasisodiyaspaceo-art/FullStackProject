import reviewService from '../services/review.service.js';
import { catchAsync, sendSuccess } from '../utils/helpers.js';
import { buildPaginationMeta } from '../utils/pagination.js';

export const adminGetAll = catchAsync(async (req, res) => {
  const result = await reviewService.adminGetAll(req.query);
  sendSuccess(res, result.reviews, 200, buildPaginationMeta(result.total, result.page, result.limit));
});

export const adminApprove = catchAsync(async (req, res) => {
  const review = await reviewService.adminApprove(req.params.id);
  sendSuccess(res, review);
});

export const adminReject = catchAsync(async (req, res) => {
  const result = await reviewService.adminReject(req.params.id);
  sendSuccess(res, result);
});
