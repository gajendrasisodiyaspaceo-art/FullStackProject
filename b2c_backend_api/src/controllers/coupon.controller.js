import couponService from '../services/coupon.service.js';
import { catchAsync, sendSuccess } from '../utils/helpers.js';
import { buildPaginationMeta } from '../utils/pagination.js';

export const getAll = catchAsync(async (req, res) => {
  const result = await couponService.adminGetAll(req.query);
  sendSuccess(res, result.coupons, 200, buildPaginationMeta(result.total, result.page, result.limit));
});

export const getById = catchAsync(async (req, res) => {
  const coupon = await couponService.adminGetById(req.params.id);
  sendSuccess(res, coupon);
});

export const create = catchAsync(async (req, res) => {
  const coupon = await couponService.adminCreate(req.body);
  sendSuccess(res, coupon, 201);
});

export const update = catchAsync(async (req, res) => {
  const coupon = await couponService.adminUpdate(req.params.id, req.body);
  sendSuccess(res, coupon);
});

export const remove = catchAsync(async (req, res) => {
  const result = await couponService.adminDelete(req.params.id);
  sendSuccess(res, result);
});
