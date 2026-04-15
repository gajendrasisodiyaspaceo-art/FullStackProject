import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import ProductVariant from '../models/ProductVariant.js';
import User from '../models/User.js';
import Coupon from '../models/Coupon.js';
import Return from '../models/Return.js';
import couponService from './coupon.service.js';
import notificationService from './notification.service.js';
import { AppError } from '../utils/helpers.js';
import ERROR_CODES from '../utils/error-codes.js';
import { ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES, RETURN_STATUSES, RETURN_REASONS } from '../utils/constants.js';

const VALID_TRANSITIONS = {
  [ORDER_STATUSES.PENDING]: [ORDER_STATUSES.CONFIRMED, ORDER_STATUSES.CANCELLED],
  [ORDER_STATUSES.CONFIRMED]: [ORDER_STATUSES.PROCESSING, ORDER_STATUSES.CANCELLED],
  [ORDER_STATUSES.PROCESSING]: [ORDER_STATUSES.SHIPPED, ORDER_STATUSES.CANCELLED],
  [ORDER_STATUSES.SHIPPED]: [ORDER_STATUSES.OUT_FOR_DELIVERY, ORDER_STATUSES.RETURNED],
  [ORDER_STATUSES.OUT_FOR_DELIVERY]: [ORDER_STATUSES.DELIVERED, ORDER_STATUSES.RETURNED],
  [ORDER_STATUSES.DELIVERED]: [ORDER_STATUSES.RETURNED, ORDER_STATUSES.REFUNDED],
  [ORDER_STATUSES.CANCELLED]: [],
  [ORDER_STATUSES.RETURNED]: [ORDER_STATUSES.REFUNDED],
  [ORDER_STATUSES.REFUNDED]: [],
};

const placeOrder = async (userId, { shippingAddressId, paymentMethod, notes }) => {
  const cart = await Cart.findOne({ user: userId })
    .populate('items.product', 'name images basePrice salePrice stockQuantity allowBackorder isActive')
    .populate('items.variant', 'sku price salePrice stockQuantity attributes isActive');

  if (!cart || cart.items.length === 0) throw new AppError(ERROR_CODES.CART_004);

  const user = await User.findById(userId);
  const address = user.addresses.id(shippingAddressId);
  if (!address) throw new AppError(ERROR_CODES.USER_003);

  const orderItems = [];
  for (const item of cart.items) {
    const product = item.product;
    if (!product || !product.isActive) throw new AppError(ERROR_CODES.CART_002);

    let unitPrice = product.salePrice || product.basePrice;
    let stockQty = product.stockQuantity;
    let variantAttributes = null;

    if (item.variant) {
      unitPrice = item.variant.salePrice || item.variant.price;
      stockQty = item.variant.stockQuantity;
      variantAttributes = item.variant.attributes;
    }

    if (stockQty < item.quantity && !product.allowBackorder) {
      throw new AppError(ERROR_CODES.CART_003);
    }

    orderItems.push({
      product: product._id,
      variant: item.variant?._id,
      productName: product.name,
      variantAttributes,
      quantity: item.quantity,
      unitPrice,
      totalPrice: unitPrice * item.quantity,
      productImage: product.images?.[0]?.url || null,
    });
  }

  let couponCode = null;
  if (cart.coupon) {
    const coupon = await Coupon.findById(cart.coupon);
    if (coupon) {
      couponCode = coupon.code;
      await couponService.incrementUsage(coupon._id, userId);
    }
  }

  const shippingAddress = {
    fullName: address.fullName,
    phone: address.phone,
    addressLine1: address.addressLine1,
    addressLine2: address.addressLine2,
    city: address.city,
    state: address.state,
    country: address.country,
    postalCode: address.postalCode,
  };

  const order = await Order.create({
    user: userId,
    items: orderItems,
    shippingAddress,
    billingAddress: shippingAddress,
    paymentMethod,
    subtotal: cart.subtotal,
    discount: cart.discount,
    couponCode,
    tax: cart.tax,
    shippingFee: cart.shippingEstimate,
    total: cart.total,
    notes,
  });

  // Decrement stock
  for (const item of cart.items) {
    if (item.variant) {
      await ProductVariant.findByIdAndUpdate(item.variant._id || item.variant, {
        $inc: { stockQuantity: -item.quantity },
      });
    } else {
      await Product.findByIdAndUpdate(item.product._id || item.product, {
        $inc: { stockQuantity: -item.quantity, totalSold: item.quantity },
      });
    }
  }

  // Clear cart
  cart.items = [];
  cart.coupon = null;
  cart.subtotal = 0;
  cart.discount = 0;
  cart.tax = 0;
  cart.total = 0;
  await cart.save();

  notificationService.notifyOrderPlaced(userId, order).catch(() => {});

  return order;
};

const getOrders = async (userId, { page = 1, limit = 20, status }) => {
  const filter = { user: userId };
  if (status) filter.status = status;

  const skip = (page - 1) * limit;
  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);

  return { orders, total, page, limit };
};

const getOrderByNumber = async (userId, orderNumber) => {
  const order = await Order.findOne({ orderNumber, user: userId });
  if (!order) throw new AppError(ERROR_CODES.ORDER_001);
  return order;
};

const cancelOrder = async (userId, orderNumber) => {
  const order = await Order.findOne({ orderNumber, user: userId });
  if (!order) throw new AppError(ERROR_CODES.ORDER_001);

  const cancellable = [ORDER_STATUSES.PENDING, ORDER_STATUSES.CONFIRMED];
  if (!cancellable.includes(order.status)) {
    throw new AppError(ERROR_CODES.ORDER_002);
  }

  order.status = ORDER_STATUSES.CANCELLED;
  order.statusHistory.push({
    status: ORDER_STATUSES.CANCELLED,
    note: 'Cancelled by customer',
    updatedBy: userId,
    createdAt: new Date(),
  });

  // Restore stock
  for (const item of order.items) {
    if (item.variant) {
      await ProductVariant.findByIdAndUpdate(item.variant, {
        $inc: { stockQuantity: item.quantity },
      });
    } else {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stockQuantity: item.quantity, totalSold: -item.quantity },
      });
    }
  }

  await order.save();

  notificationService.notifyOrderCancelled(userId, order).catch(() => {});

  return order;
};

const trackOrder = async (userId, orderNumber) => {
  const order = await Order.findOne({ orderNumber, user: userId })
    .select('orderNumber status statusHistory trackingNumber courierName courierTrackingUrl estimatedDelivery deliveredAt');
  if (!order) throw new AppError(ERROR_CODES.ORDER_001);
  return order;
};

const adminGetAll = async ({ page = 1, limit = 20, status, search }) => {
  const filter = {};
  if (status) filter.status = status;
  if (search) {
    filter.$or = [
      { orderNumber: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;
  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('user', 'firstName lastName email'),
    Order.countDocuments(filter),
  ]);

  return { orders, total, page, limit };
};

const adminGetById = async (id) => {
  const order = await Order.findById(id).populate('user', 'firstName lastName email phone');
  if (!order) throw new AppError(ERROR_CODES.ORDER_001);
  return order;
};

const adminUpdateStatus = async (id, { status, note }, adminId) => {
  const order = await Order.findById(id);
  if (!order) throw new AppError(ERROR_CODES.ORDER_001);

  const allowed = VALID_TRANSITIONS[order.status];
  if (!allowed || !allowed.includes(status)) {
    throw new AppError(ERROR_CODES.ORDER_003);
  }

  order.status = status;
  order.statusHistory.push({
    status,
    note,
    updatedBy: adminId,
    createdAt: new Date(),
  });

  if (status === ORDER_STATUSES.CONFIRMED && order.paymentStatus === PAYMENT_STATUSES.PENDING) {
    order.paymentStatus = PAYMENT_STATUSES.PAID;
  }

  if (status === ORDER_STATUSES.DELIVERED) {
    order.deliveredAt = new Date();
  }

  await order.save();

  // Auto-create Return document when admin sets status to RETURNED
  if (status === ORDER_STATUSES.RETURNED) {
    try {
      const existingReturn = await Return.findOne({ order: order._id });
      if (!existingReturn) {
        await Return.create({
          order: order._id,
          user: order.user,
          items: order.items.map(item => ({
            orderItem: item._id,
            quantity: item.quantity,
            reason: RETURN_REASONS.CHANGED_MIND,
          })),
          pickupAddress: order.shippingAddress,
          status: RETURN_STATUSES.APPROVED,
          adminNotes: 'Return initiated by admin',
        });
      }
    } catch (err) {
      console.error('Failed to auto-create Return document:', err.message);
    }
  }

  if (status === ORDER_STATUSES.DELIVERED) {
    notificationService.notifyDelivered(order.user, order).catch(() => {});
  } else {
    notificationService.notifyOrderStatusUpdate(order.user, order, status).catch(() => {});
  }

  return order;
};

const adminAddTracking = async (id, { trackingNumber, courierName, courierTrackingUrl, estimatedDelivery }) => {
  const order = await Order.findById(id);
  if (!order) throw new AppError(ERROR_CODES.ORDER_001);

  order.trackingNumber = trackingNumber;
  order.courierName = courierName;
  if (courierTrackingUrl) order.courierTrackingUrl = courierTrackingUrl;
  if (estimatedDelivery) order.estimatedDelivery = new Date(estimatedDelivery);

  await order.save();

  notificationService.notifyShipped(order.user, order).catch(() => {});

  return order;
};

export default {
  placeOrder, getOrders, getOrderByNumber, cancelOrder, trackOrder,
  adminGetAll, adminGetById, adminUpdateStatus, adminAddTracking,
};
