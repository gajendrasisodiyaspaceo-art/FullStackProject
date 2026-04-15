import paymentService from '../services/payment.service.js';
import { catchAsync, sendSuccess } from '../utils/helpers.js';

export const initiatePayment = catchAsync(async (req, res) => {
  const result = await paymentService.initiatePayment(req.body.orderId, req.user._id, req.body);
  sendSuccess(res, result, 201);
});

export const confirmPayment = catchAsync(async (req, res) => {
  const payment = await paymentService.confirmPayment(req.body.paymentId, req.body.providerPaymentId);
  sendSuccess(res, payment);
});

export const webhook = catchAsync(async (req, res) => {
  const result = await paymentService.handleWebhook(req.params.provider, req.body);
  sendSuccess(res, result);
});

export const getPaymentStatus = catchAsync(async (req, res) => {
  const payment = await paymentService.getPaymentStatus(req.params.id);
  sendSuccess(res, payment);
});
