import cartService from '../services/cart.service.js';
import { catchAsync, sendSuccess } from '../utils/helpers.js';

export const getCart = catchAsync(async (req, res) => {
  const cart = await cartService.getCart(req.user._id);
  sendSuccess(res, cart);
});

export const addItem = catchAsync(async (req, res) => {
  const cart = await cartService.addItem(req.user._id, req.body);
  sendSuccess(res, cart, 201);
});

export const updateItem = catchAsync(async (req, res) => {
  const cart = await cartService.updateItem(req.user._id, req.params.itemId, req.body.quantity);
  sendSuccess(res, cart);
});

export const removeItem = catchAsync(async (req, res) => {
  const cart = await cartService.removeItem(req.user._id, req.params.itemId);
  sendSuccess(res, cart);
});

export const clearCart = catchAsync(async (req, res) => {
  const cart = await cartService.clearCart(req.user._id);
  sendSuccess(res, cart);
});

export const applyCoupon = catchAsync(async (req, res) => {
  const cart = await cartService.applyCoupon(req.user._id, req.body.code);
  sendSuccess(res, cart);
});

export const removeCoupon = catchAsync(async (req, res) => {
  const cart = await cartService.removeCoupon(req.user._id);
  sendSuccess(res, cart);
});

export const syncCart = catchAsync(async (req, res) => {
  const cart = await cartService.syncCart(req.user._id, req.body.items);
  sendSuccess(res, cart);
});

export const getCartSummary = catchAsync(async (req, res) => {
  const summary = await cartService.getCartSummary(req.user._id);
  sendSuccess(res, summary);
});
