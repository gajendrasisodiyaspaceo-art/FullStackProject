import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';
import cartService from './cart.service.js';
import { AppError } from '../utils/helpers.js';
import ERROR_CODES from '../utils/error-codes.js';

const getWishlist = async (userId) => {
  let wishlist = await Wishlist.findOne({ user: userId })
    .populate('items.product', 'name slug images basePrice salePrice stockQuantity isActive averageRating');

  if (!wishlist) {
    wishlist = await Wishlist.create({ user: userId, items: [] });
  }

  return wishlist;
};

const addItem = async (userId, productId) => {
  const product = await Product.findById(productId);
  if (!product) throw new AppError(ERROR_CODES.GEN_002);

  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) {
    wishlist = new Wishlist({ user: userId, items: [] });
  }

  const exists = wishlist.items.some((item) => item.product.toString() === productId);
  if (exists) throw new AppError(ERROR_CODES.WISH_001);

  wishlist.items.push({ product: productId });
  await wishlist.save();

  return getWishlist(userId);
};

const removeItem = async (userId, productId) => {
  const wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) throw new AppError(ERROR_CODES.WISH_002);

  const idx = wishlist.items.findIndex((item) => item.product.toString() === productId);
  if (idx === -1) throw new AppError(ERROR_CODES.WISH_002);

  wishlist.items.splice(idx, 1);
  await wishlist.save();

  return getWishlist(userId);
};

const moveToCart = async (userId, productId) => {
  const wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) throw new AppError(ERROR_CODES.WISH_002);

  const idx = wishlist.items.findIndex((item) => item.product.toString() === productId);
  if (idx === -1) throw new AppError(ERROR_CODES.WISH_002);

  await cartService.addItem(userId, { productId, quantity: 1 });

  wishlist.items.splice(idx, 1);
  await wishlist.save();

  return getWishlist(userId);
};

export default {
  getWishlist, addItem, removeItem, moveToCart,
};
