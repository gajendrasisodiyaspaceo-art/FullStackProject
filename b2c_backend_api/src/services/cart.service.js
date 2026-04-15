import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import ProductVariant from '../models/ProductVariant.js';
import Coupon from '../models/Coupon.js';
import couponService from './coupon.service.js';
import { AppError } from '../utils/helpers.js';
import ERROR_CODES from '../utils/error-codes.js';
import { COUPON_TYPES } from '../utils/constants.js';

const TAX_RATE = 0.15;

const recalculateTotals = async (cart) => {
  let subtotal = 0;
  for (const item of cart.items) {
    subtotal += item.price * item.quantity;
  }
  cart.subtotal = subtotal;

  let discount = 0;
  if (cart.coupon) {
    const coupon = await Coupon.findById(cart.coupon);
    if (coupon && coupon.isActive) {
      if (coupon.type === COUPON_TYPES.PERCENTAGE) {
        discount = subtotal * (coupon.value / 100);
        if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
      } else if (coupon.type === COUPON_TYPES.FIXED) {
        discount = Math.min(coupon.value, subtotal);
      } else if (coupon.type === COUPON_TYPES.FREE_SHIPPING) {
        cart.shippingEstimate = 0;
      }
    }
  }
  cart.discount = Math.round(discount * 100) / 100;

  const taxableAmount = subtotal - cart.discount;
  cart.tax = Math.round(taxableAmount * TAX_RATE * 100) / 100;
  cart.total = Math.round((taxableAmount + cart.tax + cart.shippingEstimate) * 100) / 100;

  return cart;
};

const getCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId })
    .populate('items.product', 'name slug images basePrice salePrice stockQuantity isActive hasVariants')
    .populate('items.variant', 'sku price salePrice stockQuantity attributes isActive')
    .populate('coupon', 'code type value');

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
    cart = await Cart.findById(cart._id)
      .populate('items.product', 'name slug images basePrice salePrice stockQuantity isActive hasVariants')
      .populate('items.variant', 'sku price salePrice stockQuantity attributes isActive')
      .populate('coupon', 'code type value');
  }

  return cart;
};

const addItem = async (userId, { productId, variantId, quantity }) => {
  const product = await Product.findById(productId);
  if (!product || !product.isActive) throw new AppError(ERROR_CODES.CART_002);

  let price = product.salePrice || product.basePrice;
  let stockQty = product.stockQuantity;

  if (variantId) {
    const variant = await ProductVariant.findById(variantId);
    if (!variant || !variant.isActive) throw new AppError(ERROR_CODES.CART_002);
    price = variant.salePrice || variant.price;
    stockQty = variant.stockQuantity;
  }

  if (stockQty < quantity && !product.allowBackorder) {
    throw new AppError(ERROR_CODES.CART_003);
  }

  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = new Cart({ user: userId, items: [] });
  }

  const existingIdx = cart.items.findIndex(
    (item) => item.product.toString() === productId &&
      ((!variantId && !item.variant) || (item.variant && item.variant.toString() === variantId)),
  );

  if (existingIdx > -1) {
    const newQty = cart.items[existingIdx].quantity + quantity;
    if (stockQty < newQty && !product.allowBackorder) {
      throw new AppError(ERROR_CODES.CART_003);
    }
    cart.items[existingIdx].quantity = newQty;
    cart.items[existingIdx].price = price;
  } else {
    cart.items.push({ product: productId, variant: variantId, quantity, price });
  }

  await recalculateTotals(cart);
  await cart.save();

  return getCart(userId);
};

const updateItem = async (userId, itemId, quantity) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) throw new AppError(ERROR_CODES.CART_001);

  const item = cart.items.id(itemId);
  if (!item) throw new AppError(ERROR_CODES.GEN_002);

  const product = await Product.findById(item.product);
  if (!product || !product.isActive) throw new AppError(ERROR_CODES.CART_002);

  let price = product.salePrice || product.basePrice;
  let stockQty = product.stockQuantity;
  if (item.variant) {
    const variant = await ProductVariant.findById(item.variant);
    if (variant) {
      stockQty = variant.stockQuantity;
      price = variant.salePrice || variant.price;
    }
  }

  if (stockQty < quantity && !product.allowBackorder) {
    throw new AppError(ERROR_CODES.CART_003);
  }

  item.quantity = quantity;
  item.price = price;
  await recalculateTotals(cart);
  await cart.save();

  return getCart(userId);
};

const removeItem = async (userId, itemId) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) throw new AppError(ERROR_CODES.CART_001);

  cart.items.pull(itemId);
  await recalculateTotals(cart);
  await cart.save();

  return getCart(userId);
};

const clearCart = async (userId) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) throw new AppError(ERROR_CODES.CART_001);

  cart.items = [];
  cart.coupon = null;
  cart.discount = 0;
  await recalculateTotals(cart);
  await cart.save();

  return getCart(userId);
};

const applyCoupon = async (userId, code) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) throw new AppError(ERROR_CODES.CART_001);
  if (cart.items.length === 0) throw new AppError(ERROR_CODES.CART_004);

  const coupon = await couponService.validateCoupon(code, userId, cart.subtotal, cart.items);
  cart.coupon = coupon._id;
  await recalculateTotals(cart);
  await cart.save();

  return getCart(userId);
};

const removeCoupon = async (userId) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) throw new AppError(ERROR_CODES.CART_001);

  cart.coupon = null;
  cart.discount = 0;
  await recalculateTotals(cart);
  await cart.save();

  return getCart(userId);
};

const syncCart = async (userId, items) => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = new Cart({ user: userId, items: [] });
  }

  for (const { productId, variantId, quantity } of items) {
    const product = await Product.findById(productId);
    if (!product || !product.isActive) continue;

    let price = product.salePrice || product.basePrice;
    if (variantId) {
      const variant = await ProductVariant.findById(variantId);
      if (variant && variant.isActive) {
        price = variant.salePrice || variant.price;
      }
    }

    const existingIdx = cart.items.findIndex(
      (item) => item.product.toString() === productId &&
        ((!variantId && !item.variant) || (item.variant && item.variant.toString() === variantId)),
    );

    if (existingIdx > -1) {
      cart.items[existingIdx].quantity += quantity;
      cart.items[existingIdx].price = price;
    } else {
      cart.items.push({ product: productId, variant: variantId, quantity, price });
    }
  }

  cart.lastSyncedAt = new Date();
  await recalculateTotals(cart);
  await cart.save();

  return getCart(userId);
};

const getCartSummary = async (userId) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) return { subtotal: 0, discount: 0, tax: 0, shippingEstimate: 0, total: 0, itemCount: 0 };

  return {
    subtotal: cart.subtotal,
    discount: cart.discount,
    tax: cart.tax,
    shippingEstimate: cart.shippingEstimate,
    total: cart.total,
    itemCount: cart.items.reduce((sum, item) => sum + item.quantity, 0),
  };
};

export default {
  getCart, addItem, updateItem, removeItem, clearCart,
  applyCoupon, removeCoupon, syncCart, getCartSummary,
};
