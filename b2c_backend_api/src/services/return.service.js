import Return from '../models/Return.js';
import Order from '../models/Order.js';
import paymentService from './payment.service.js';
import notificationService from './notification.service.js';
import { AppError } from '../utils/helpers.js';
import ERROR_CODES from '../utils/error-codes.js';
import { ORDER_STATUSES, RETURN_STATUSES, RETURN_REASONS } from '../utils/constants.js';

const RETURN_WINDOW_DAYS = 14;

const VALID_RETURN_TRANSITIONS = {
  [RETURN_STATUSES.REQUESTED]: [RETURN_STATUSES.APPROVED, RETURN_STATUSES.REJECTED],
  [RETURN_STATUSES.APPROVED]: [RETURN_STATUSES.PICKED_UP],
  [RETURN_STATUSES.REJECTED]: [],
  [RETURN_STATUSES.PICKED_UP]: [RETURN_STATUSES.RECEIVED],
  [RETURN_STATUSES.RECEIVED]: [RETURN_STATUSES.REFUND_INITIATED],
  [RETURN_STATUSES.REFUND_INITIATED]: [RETURN_STATUSES.COMPLETED],
  [RETURN_STATUSES.COMPLETED]: [],
};

const createReturn = async (userId, { orderId, items, images }) => {
  const order = await Order.findOne({ _id: orderId, user: userId });
  if (!order) throw new AppError(ERROR_CODES.ORDER_001);

  if (order.status !== ORDER_STATUSES.DELIVERED) {
    throw new AppError(ERROR_CODES.RETURN_002);
  }

  const daysSinceDelivery = (Date.now() - new Date(order.deliveredAt).getTime()) / (1000 * 60 * 60 * 24);
  if (daysSinceDelivery > RETURN_WINDOW_DAYS) {
    throw new AppError(ERROR_CODES.RETURN_003);
  }

  const returnItems = items.map((item) => ({
    orderItem: item.orderItemId,
    quantity: item.quantity,
    reason: item.reason,
    notes: item.notes,
  }));

  const returnRequest = await Return.create({
    order: orderId,
    user: userId,
    items: returnItems,
    pickupAddress: order.shippingAddress,
    images: images || [],
  });

  notificationService.notifyReturnCreated(userId, returnRequest, order).catch(() => {});

  return returnRequest;
};

const getUserReturns = async (userId, { page = 1, limit = 20, status }) => {
  const filter = { user: userId };
  if (status) filter.status = status;

  const skip = (page - 1) * limit;
  const [returns, total] = await Promise.all([
    Return.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('order', 'orderNumber total'),
    Return.countDocuments(filter),
  ]);

  return { returns, total, page, limit };
};

const getReturnByNumber = async (userId, returnNumber) => {
  const returnRequest = await Return.findOne({ returnNumber, user: userId })
    .populate('order', 'orderNumber total currency items');
  if (!returnRequest) throw new AppError(ERROR_CODES.RETURN_001);
  return returnRequest;
};

const adminGetAll = async ({ page = 1, limit = 20, status }) => {
  // Backfill: find "returned" orders missing a Return document
  try {
    const returnedOrders = await Order.find({ status: ORDER_STATUSES.RETURNED });
    for (const order of returnedOrders) {
      const existing = await Return.findOne({ order: order._id });
      if (!existing) {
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
          adminNotes: 'Return initiated by admin (backfill)',
        });
      }
    }
  } catch (err) {
    console.error('Return backfill error:', err.message);
  }

  const filter = {};
  if (status) filter.status = status;

  const skip = (page - 1) * limit;
  const [returns, total] = await Promise.all([
    Return.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'firstName lastName email')
      .populate('order', 'orderNumber total'),
    Return.countDocuments(filter),
  ]);

  return { returns, total, page, limit };
};

const adminGetById = async (id) => {
  const returnRequest = await Return.findById(id)
    .populate('user', 'firstName lastName email phone')
    .populate('order', 'orderNumber total currency items shippingAddress');
  if (!returnRequest) throw new AppError(ERROR_CODES.RETURN_001);
  return returnRequest;
};

const adminUpdateStatus = async (id, { status, note, refundAmount }, adminId) => {
  const returnRequest = await Return.findById(id);
  if (!returnRequest) throw new AppError(ERROR_CODES.RETURN_001);

  const allowed = VALID_RETURN_TRANSITIONS[returnRequest.status];
  if (!allowed || !allowed.includes(status)) {
    throw new AppError(ERROR_CODES.RETURN_004);
  }

  returnRequest.status = status;
  returnRequest.statusHistory.push({
    status,
    note,
    updatedBy: adminId,
    createdAt: new Date(),
  });

  if (refundAmount !== undefined) {
    returnRequest.refundAmount = refundAmount;
  }

  if (note) {
    returnRequest.adminNotes = note;
  }

  await returnRequest.save();

  notificationService.notifyReturnStatusChange(returnRequest.user, returnRequest, status).catch(() => {});

  if (status === RETURN_STATUSES.REFUND_INITIATED) {
    const amount = returnRequest.refundAmount || 0;
    await paymentService.initiateRefund(returnRequest.order, amount, 'Return refund');
    notificationService.notifyRefundProcessed(returnRequest.user, { _id: returnRequest.order, orderNumber: returnRequest.returnNumber, currency: 'SAR' }, amount).catch(() => {});
  }

  return returnRequest;
};

export default { createReturn, getUserReturns, getReturnByNumber, adminGetAll, adminGetById, adminUpdateStatus };
