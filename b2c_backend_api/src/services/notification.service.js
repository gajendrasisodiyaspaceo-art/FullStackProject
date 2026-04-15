import User from '../models/User.js';
import Notification from '../models/Notification.js';
import emailService from './email.service.js';
import smsService from './sms.service.js';
import initFirebase from '../config/firebase.js';
import logger from '../utils/logger.js';

const storeNotification = async (userId, type, title, body, data = {}, relatedOrder = null) => {
  try {
    await Notification.create({
      user: userId,
      type,
      title,
      body,
      data,
      relatedOrder,
    });
  } catch (err) {
    logger.error('[Notification] storeNotification error:', err.message);
  }
};

const sendPush = async (userId, title, body, data = {}) => {
  try {
    const user = await User.findById(userId).select('fcmTokens');
    if (!user || !user.fcmTokens || user.fcmTokens.length === 0) return;

    const admin = initFirebase();
    if (!admin.apps.length) {
      logger.info(`[Push] (no Firebase app) ${title}: ${body} → userId=${userId}`);
      return;
    }

    const message = {
      notification: { title, body },
      data: { ...data, userId: userId.toString() },
    };

    const results = await Promise.allSettled(
      user.fcmTokens.map((token) =>
        admin.messaging().send({ ...message, token }),
      ),
    );

    const failedTokens = [];
    results.forEach((result, idx) => {
      if (result.status === 'rejected') {
        failedTokens.push(user.fcmTokens[idx]);
      }
    });

    if (failedTokens.length > 0) {
      await User.findByIdAndUpdate(userId, {
        $pull: { fcmTokens: { $in: failedTokens } },
      });
    }
  } catch (err) {
    logger.error(`[Push] Error sending to userId=${userId}:`, err.message);
  }
};

const getUserPrefs = async (userId) => {
  const user = await User.findById(userId).select('email phone notificationPreferences');
  return user;
};

const notifyOrderPlaced = async (userId, order) => {
  try {
    const user = await getUserPrefs(userId);
    if (!user) return;

    const prefs = user.notificationPreferences;

    if (prefs.email && prefs.orderUpdates && user.email) {
      await emailService.sendOrderConfirmation(user.email, order);
    }
    if (prefs.sms && prefs.orderUpdates && user.phone) {
      await smsService.sendOrderConfirmation(user.phone, order.orderNumber, order.total);
    }
    if (prefs.push && prefs.orderUpdates) {
      await sendPush(userId, 'Order Placed', `Your order #${order.orderNumber} has been placed.`, { orderId: order._id.toString() });
    }

    await storeNotification(userId, 'order_placed', 'Order Placed', `Your order #${order.orderNumber} has been placed.`, { orderId: order._id.toString() }, order._id);
  } catch (err) {
    logger.error('[Notification] notifyOrderPlaced error:', err.message);
  }
};

const notifyOrderStatusUpdate = async (userId, order, status) => {
  try {
    const user = await getUserPrefs(userId);
    if (!user) return;

    const prefs = user.notificationPreferences;

    if (prefs.email && prefs.orderUpdates && user.email) {
      await emailService.sendOrderStatusUpdate(user.email, order, status);
    }
    if (prefs.push && prefs.orderUpdates) {
      await sendPush(userId, 'Order Update', `Your order #${order.orderNumber} is now ${status}.`, { orderId: order._id.toString() });
    }

    await storeNotification(userId, `order_${status}`, 'Order Update', `Your order #${order.orderNumber} is now ${status}.`, { orderId: order._id.toString() }, order._id);
  } catch (err) {
    logger.error('[Notification] notifyOrderStatusUpdate error:', err.message);
  }
};

const notifyShipped = async (userId, order) => {
  try {
    const user = await getUserPrefs(userId);
    if (!user) return;

    const prefs = user.notificationPreferences;

    if (prefs.email && prefs.orderUpdates && user.email) {
      await emailService.sendShippingNotification(user.email, order);
    }
    if (prefs.sms && prefs.orderUpdates && user.phone) {
      await smsService.sendShippingUpdate(user.phone, order.orderNumber, order.trackingNumber);
    }
    if (prefs.push && prefs.orderUpdates) {
      await sendPush(userId, 'Order Shipped', `Your order #${order.orderNumber} has been shipped!`, { orderId: order._id.toString() });
    }

    await storeNotification(userId, 'order_shipped', 'Order Shipped', `Your order #${order.orderNumber} has been shipped!`, { orderId: order._id.toString() }, order._id);
  } catch (err) {
    logger.error('[Notification] notifyShipped error:', err.message);
  }
};

const notifyDelivered = async (userId, order) => {
  try {
    const user = await getUserPrefs(userId);
    if (!user) return;

    const prefs = user.notificationPreferences;

    if (prefs.email && prefs.orderUpdates && user.email) {
      await emailService.sendDeliveryConfirmation(user.email, order);
    }
    if (prefs.sms && prefs.orderUpdates && user.phone) {
      await smsService.sendDeliveryConfirmation(user.phone, order.orderNumber);
    }
    if (prefs.push && prefs.orderUpdates) {
      await sendPush(userId, 'Order Delivered', `Your order #${order.orderNumber} has been delivered.`, { orderId: order._id.toString() });
    }

    await storeNotification(userId, 'order_delivered', 'Order Delivered', `Your order #${order.orderNumber} has been delivered.`, { orderId: order._id.toString() }, order._id);
  } catch (err) {
    logger.error('[Notification] notifyDelivered error:', err.message);
  }
};

const notifyPaymentReceived = async (userId, order, payment) => {
  try {
    const user = await getUserPrefs(userId);
    if (!user) return;

    const prefs = user.notificationPreferences;

    if (prefs.email && prefs.orderUpdates && user.email) {
      await emailService.sendPaymentConfirmation(user.email, order, payment);
    }
    if (prefs.sms && prefs.orderUpdates && user.phone) {
      await smsService.sendPaymentConfirmation(user.phone, order.orderNumber, payment.amount);
    }
    if (prefs.push && prefs.orderUpdates) {
      await sendPush(userId, 'Payment Received', `Payment for order #${order.orderNumber} confirmed.`, { orderId: order._id.toString() });
    }

    await storeNotification(userId, 'payment_confirmed', 'Payment Received', `Payment for order #${order.orderNumber} confirmed.`, { orderId: order._id.toString() }, order._id);
  } catch (err) {
    logger.error('[Notification] notifyPaymentReceived error:', err.message);
  }
};

const notifyOrderCancelled = async (userId, order) => {
  try {
    const user = await getUserPrefs(userId);
    if (!user) return;

    const prefs = user.notificationPreferences;

    if (prefs.email && prefs.orderUpdates && user.email) {
      await emailService.sendOrderStatusUpdate(user.email, order, 'cancelled');
    }
    if (prefs.push && prefs.orderUpdates) {
      await sendPush(userId, 'Order Cancelled', `Your order #${order.orderNumber} has been cancelled.`, { orderId: order._id.toString() });
    }

    await storeNotification(userId, 'order_cancelled', 'Order Cancelled', `Your order #${order.orderNumber} has been cancelled.`, { orderId: order._id.toString() }, order._id);
  } catch (err) {
    logger.error('[Notification] notifyOrderCancelled error:', err.message);
  }
};

const notifyRefundProcessed = async (userId, order, amount) => {
  try {
    const user = await getUserPrefs(userId);
    if (!user) return;

    const prefs = user.notificationPreferences;

    if (prefs.email && prefs.orderUpdates && user.email) {
      await emailService.sendRefundConfirmation(user.email, order, amount);
    }
    if (prefs.sms && prefs.orderUpdates && user.phone) {
      await smsService.sendRefundConfirmation(user.phone, order.orderNumber, amount);
    }
    if (prefs.push && prefs.orderUpdates) {
      await sendPush(userId, 'Refund Processed', `A refund of ${amount} ${order.currency} for order #${order.orderNumber} has been processed.`, { orderId: order._id.toString() });
    }

    await storeNotification(userId, 'refund_processed', 'Refund Processed', `A refund of ${amount} ${order.currency} for order #${order.orderNumber} has been processed.`, { orderId: order._id.toString() }, order._id);
  } catch (err) {
    logger.error('[Notification] notifyRefundProcessed error:', err.message);
  }
};

const notifyWelcome = async (userId) => {
  try {
    const user = await getUserPrefs(userId);
    if (!user) return;

    const prefs = user.notificationPreferences;

    if (prefs.email && user.email) {
      await emailService.sendWelcomeEmail(user.email, user.firstName || 'there');
    }
    if (prefs.push) {
      await sendPush(userId, 'Welcome!', 'Welcome to NAEL STORE! Start exploring our collection.');
    }

    await storeNotification(userId, 'welcome', 'Welcome!', 'Welcome to NAEL STORE! Start exploring our collection.');
  } catch (err) {
    logger.error('[Notification] notifyWelcome error:', err.message);
  }
};

const notifyReturnCreated = async (userId, returnRequest, order) => {
  try {
    const user = await getUserPrefs(userId);
    if (!user) return;

    const prefs = user.notificationPreferences;

    if (prefs.email && prefs.orderUpdates && user.email) {
      await emailService.sendReturnConfirmation(user.email, returnRequest, order.orderNumber);
    }
    if (prefs.push && prefs.orderUpdates) {
      await sendPush(userId, 'Return Requested', `Your return #${returnRequest.returnNumber} has been submitted.`, { returnNumber: returnRequest.returnNumber });
    }

    await storeNotification(userId, 'return_created', 'Return Requested', `Your return #${returnRequest.returnNumber} has been submitted.`, { returnNumber: returnRequest.returnNumber }, order._id);
  } catch (err) {
    logger.error('[Notification] notifyReturnCreated error:', err.message);
  }
};

const notifyReturnStatusChange = async (userId, returnRequest, status) => {
  try {
    const user = await getUserPrefs(userId);
    if (!user) return;

    const prefs = user.notificationPreferences;

    const statusLabels = {
      approved: 'Approved',
      rejected: 'Rejected',
      picked_up: 'Picked Up',
      received: 'Received',
      refund_initiated: 'Refund Initiated',
      completed: 'Completed',
    };
    const label = statusLabels[status] || status;

    if (prefs.email && prefs.orderUpdates && user.email) {
      await emailService.sendReturnStatusUpdate(user.email, returnRequest.returnNumber, label);
    }
    if (prefs.sms && prefs.orderUpdates && user.phone) {
      await smsService.sendReturnStatusUpdate(user.phone, returnRequest.returnNumber, label);
    }
    if (prefs.push && prefs.orderUpdates) {
      await sendPush(userId, 'Return Update', `Your return #${returnRequest.returnNumber} is now: ${label}.`, { returnNumber: returnRequest.returnNumber });
    }

    await storeNotification(userId, 'return_updated', 'Return Update', `Your return #${returnRequest.returnNumber} is now: ${label}.`, { returnNumber: returnRequest.returnNumber }, returnRequest.order);
  } catch (err) {
    logger.error('[Notification] notifyReturnStatusChange error:', err.message);
  }
};

const notifyReviewApproved = async (userId, review) => {
  try {
    const user = await getUserPrefs(userId);
    if (!user) return;

    const prefs = user.notificationPreferences;

    const Product = (await import('../models/Product.js')).default;
    const product = await Product.findById(review.product).select('name');
    const productName = product?.name || 'your product';

    if (prefs.email && user.email) {
      await emailService.sendReviewApproval(user.email, productName);
    }
    if (prefs.push) {
      await sendPush(userId, 'Review Published', `Your review for "${productName}" has been approved and published.`, { productId: review.product.toString() });
    }

    await storeNotification(userId, 'review_approved', 'Review Published', `Your review for "${productName}" has been approved and published.`, { productId: review.product.toString() });
  } catch (err) {
    logger.error('[Notification] notifyReviewApproved error:', err.message);
  }
};

const notifyReviewRejected = async (userId, review) => {
  try {
    const user = await getUserPrefs(userId);
    if (!user) return;

    const prefs = user.notificationPreferences;

    const Product = (await import('../models/Product.js')).default;
    const product = await Product.findById(review.product).select('name');
    const productName = product?.name || 'your product';

    if (prefs.email && user.email) {
      await emailService.sendReviewRejection(user.email, productName);
    }
    if (prefs.push) {
      await sendPush(userId, 'Review Not Published', `Your review for "${productName}" did not meet our guidelines.`, { productId: review.product.toString() });
    }

    await storeNotification(userId, 'review_rejected', 'Review Not Published', `Your review for "${productName}" did not meet our guidelines.`, { productId: review.product.toString() });
  } catch (err) {
    logger.error('[Notification] notifyReviewRejected error:', err.message);
  }
};

const notifyPaymentFailed = async (userId, order) => {
  try {
    const user = await getUserPrefs(userId);
    if (!user) return;

    const prefs = user.notificationPreferences;

    if (prefs.email && prefs.orderUpdates && user.email) {
      await emailService.sendPaymentFailed(user.email, order);
    }
    if (prefs.push && prefs.orderUpdates) {
      await sendPush(userId, 'Payment Failed', `Payment for order #${order.orderNumber} has failed. Please try again.`, { orderId: order._id.toString() });
    }

    await storeNotification(userId, 'payment_failed', 'Payment Failed', `Payment for order #${order.orderNumber} has failed. Please try again.`, { orderId: order._id.toString() }, order._id);
  } catch (err) {
    logger.error('[Notification] notifyPaymentFailed error:', err.message);
  }
};

export default {
  sendPush,
  storeNotification,
  notifyOrderPlaced,
  notifyOrderStatusUpdate,
  notifyShipped,
  notifyDelivered,
  notifyPaymentReceived,
  notifyOrderCancelled,
  notifyRefundProcessed,
  notifyWelcome,
  notifyReturnCreated,
  notifyReturnStatusChange,
  notifyReviewApproved,
  notifyReviewRejected,
  notifyPaymentFailed,
};
