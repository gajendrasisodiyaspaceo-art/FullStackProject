import Payment from '../models/Payment.js';
import Order from '../models/Order.js';
import notificationService from './notification.service.js';
import { AppError } from '../utils/helpers.js';
import ERROR_CODES from '../utils/error-codes.js';
import { PAYMENT_METHODS, PAYMENT_STATUSES } from '../utils/constants.js';

const PROVIDER_MAP = {
  [PAYMENT_METHODS.CREDIT_CARD]: 'moyasar',
  [PAYMENT_METHODS.DEBIT_CARD]: 'moyasar',
  [PAYMENT_METHODS.APPLE_PAY]: 'moyasar',
  [PAYMENT_METHODS.MADA]: 'moyasar',
  [PAYMENT_METHODS.STC_PAY]: 'moyasar',
  [PAYMENT_METHODS.WALLET]: 'moyasar',
  [PAYMENT_METHODS.TABBY]: 'tabby',
  [PAYMENT_METHODS.TAMARA]: 'tamara',
  [PAYMENT_METHODS.COD]: 'cod',
};

// Provider stubs
const _moyasarInitiate = async (amount, currency, metadata) => ({
  id: `moy_${Date.now()}`,
  status: 'initiated',
  source: { type: 'creditcard', transaction_url: `https://api.moyasar.com/checkout/${Date.now()}` },
});

const _tabbyInitiate = async (amount, currency, metadata) => ({
  id: `tab_${Date.now()}`,
  status: 'created',
  configuration: { available_products: { installments: [{ web_url: `https://checkout.tabby.ai/${Date.now()}` }] } },
});

const _tamaraInitiate = async (amount, currency, metadata) => ({
  order_id: `tam_${Date.now()}`,
  status: 'new',
  checkout_url: `https://checkout.tamara.co/${Date.now()}`,
});

const _codInitiate = async (amount, currency, metadata) => ({
  id: `cod_${Date.now()}`,
  status: 'pending',
  message: 'Cash on delivery confirmed',
});

const providerInitiators = {
  moyasar: _moyasarInitiate,
  tabby: _tabbyInitiate,
  tamara: _tamaraInitiate,
  cod: _codInitiate,
};

const initiatePayment = async (orderId, userId, { method, returnUrl }) => {
  const order = await Order.findOne({ _id: orderId, user: userId });
  if (!order) throw new AppError(ERROR_CODES.ORDER_001);

  const provider = PROVIDER_MAP[method];
  if (!provider) throw new AppError(ERROR_CODES.PAY_003);

  const initiate = providerInitiators[provider];
  const providerResponse = await initiate(order.total, order.currency, {
    orderId: order._id,
    orderNumber: order.orderNumber,
    returnUrl,
  });

  const payment = await Payment.create({
    order: order._id,
    user: userId,
    method,
    provider,
    amount: order.total,
    currency: order.currency,
    status: 'pending',
    providerPaymentId: providerResponse.id || providerResponse.order_id,
    providerResponse,
  });

  order.paymentId = payment._id;
  await order.save();

  if (method === PAYMENT_METHODS.COD) {
    payment.status = 'completed';
    await payment.save();
    order.paymentStatus = PAYMENT_STATUSES.PAID;
    await order.save();
    notificationService.notifyPaymentReceived(userId, order, payment).catch(() => {});
  }

  return {
    paymentId: payment._id,
    provider,
    providerPaymentId: payment.providerPaymentId,
    checkoutUrl: providerResponse.source?.transaction_url
      || providerResponse.configuration?.available_products?.installments?.[0]?.web_url
      || providerResponse.checkout_url
      || null,
    status: payment.status,
  };
};

const confirmPayment = async (paymentId, providerPaymentId) => {
  const payment = await Payment.findById(paymentId);
  if (!payment) throw new AppError(ERROR_CODES.PAY_002);

  // Stub: In production, verify with provider API
  payment.status = 'completed';
  payment.providerPaymentId = providerPaymentId;
  await payment.save();

  const order = await Order.findById(payment.order);
  if (order) {
    order.paymentStatus = PAYMENT_STATUSES.PAID;
    order.transactionId = providerPaymentId;
    await order.save();

    notificationService.notifyPaymentReceived(order.user, order, payment).catch(() => {});
  }

  return payment;
};

const handleWebhook = async (provider, payload) => {
  // Stub: In production, verify signature per provider
  const providerPaymentId = payload.id || payload.order_id || payload.payment_id;
  if (!providerPaymentId) throw new AppError(ERROR_CODES.PAY_002);

  const payment = await Payment.findOne({ providerPaymentId });
  if (!payment) throw new AppError(ERROR_CODES.PAY_002);

  const status = payload.status === 'paid' || payload.status === 'captured' ? 'completed' : 'failed';
  payment.status = status;
  payment.providerResponse = payload;
  await payment.save();

  const order = await Order.findById(payment.order);
  if (order) {
    order.paymentStatus = status === 'completed' ? PAYMENT_STATUSES.PAID : PAYMENT_STATUSES.FAILED;
    if (status === 'completed') order.transactionId = providerPaymentId;
    await order.save();

    if (status === 'completed') {
      notificationService.notifyPaymentReceived(order.user, order, payment).catch(() => {});
    } else {
      notificationService.notifyPaymentFailed(order.user, order).catch(() => {});
    }
  }

  return { received: true };
};

const getPaymentStatus = async (paymentId) => {
  const payment = await Payment.findById(paymentId).select('status method provider amount currency providerPaymentId');
  if (!payment) throw new AppError(ERROR_CODES.PAY_002);
  return payment;
};

const initiateRefund = async (orderId, amount, reason) => {
  const order = await Order.findById(orderId);
  if (!order) throw new AppError(ERROR_CODES.ORDER_001);

  const payment = await Payment.findById(order.paymentId);
  if (!payment) throw new AppError(ERROR_CODES.PAY_002);

  // Stub: In production, call provider refund API
  const refundPayment = await Payment.create({
    order: orderId,
    user: order.user,
    method: payment.method,
    provider: payment.provider,
    amount: amount || order.total,
    currency: order.currency,
    status: 'refunded',
    providerPaymentId: `ref_${Date.now()}`,
    metadata: { reason, originalPaymentId: payment._id },
  });

  order.paymentStatus = amount && amount < order.total
    ? PAYMENT_STATUSES.PARTIALLY_REFUNDED
    : PAYMENT_STATUSES.REFUNDED;
  await order.save();

  notificationService.notifyRefundProcessed(order.user, order, amount || order.total).catch(() => {});

  return refundPayment;
};

export default {
  initiatePayment, confirmPayment, handleWebhook, getPaymentStatus, initiateRefund,
};
