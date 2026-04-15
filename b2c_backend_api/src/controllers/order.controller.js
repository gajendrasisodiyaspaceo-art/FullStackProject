import orderService from '../services/order.service.js';
import { catchAsync, sendSuccess } from '../utils/helpers.js';
import { buildPaginationMeta } from '../utils/pagination.js';

// Buyer endpoints
export const placeOrder = catchAsync(async (req, res) => {
  const order = await orderService.placeOrder(req.user._id, req.body);
  sendSuccess(res, order, 201);
});

export const getOrders = catchAsync(async (req, res) => {
  const result = await orderService.getOrders(req.user._id, req.query);
  sendSuccess(res, result.orders, 200, buildPaginationMeta(result.total, result.page, result.limit));
});

export const getOrderByNumber = catchAsync(async (req, res) => {
  const order = await orderService.getOrderByNumber(req.user._id, req.params.orderNumber);
  sendSuccess(res, order);
});

export const cancelOrder = catchAsync(async (req, res) => {
  const order = await orderService.cancelOrder(req.user._id, req.params.orderNumber);
  sendSuccess(res, order);
});

export const trackOrder = catchAsync(async (req, res) => {
  const order = await orderService.trackOrder(req.user._id, req.params.orderNumber);
  sendSuccess(res, order);
});

// Admin endpoints
export const adminGetAll = catchAsync(async (req, res) => {
  const result = await orderService.adminGetAll(req.query);
  sendSuccess(res, result.orders, 200, buildPaginationMeta(result.total, result.page, result.limit));
});

export const adminGetById = catchAsync(async (req, res) => {
  const order = await orderService.adminGetById(req.params.id);
  sendSuccess(res, order);
});

export const adminUpdateStatus = catchAsync(async (req, res) => {
  const order = await orderService.adminUpdateStatus(req.params.id, req.body, req.user._id);
  sendSuccess(res, order);
});

export const adminAddTracking = catchAsync(async (req, res) => {
  const order = await orderService.adminAddTracking(req.params.id, req.body);
  sendSuccess(res, order);
});
