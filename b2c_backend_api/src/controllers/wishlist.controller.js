import wishlistService from '../services/wishlist.service.js';
import { catchAsync, sendSuccess } from '../utils/helpers.js';

export const getWishlist = catchAsync(async (req, res) => {
  const wishlist = await wishlistService.getWishlist(req.user._id);
  sendSuccess(res, wishlist);
});

export const addItem = catchAsync(async (req, res) => {
  const wishlist = await wishlistService.addItem(req.user._id, req.params.productId);
  sendSuccess(res, wishlist, 201);
});

export const removeItem = catchAsync(async (req, res) => {
  const wishlist = await wishlistService.removeItem(req.user._id, req.params.productId);
  sendSuccess(res, wishlist);
});

export const moveToCart = catchAsync(async (req, res) => {
  const wishlist = await wishlistService.moveToCart(req.user._id, req.params.productId);
  sendSuccess(res, wishlist);
});
