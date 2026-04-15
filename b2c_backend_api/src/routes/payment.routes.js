import { Router } from 'express';
import * as paymentController from '../controllers/payment.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validation.middleware.js';
import { initiatePaymentSchema, confirmPaymentSchema } from '../validators/payment.validator.js';

const router = Router();

/**
 * @swagger
 * /api/v1/payments/initiate:
 *   post:
 *     tags: [Payments]
 *     summary: Initiate a payment
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [orderId, method]
 *             properties:
 *               orderId: { type: string }
 *               method: { type: string }
 *               returnUrl: { type: string }
 *     responses:
 *       201:
 *         description: Payment initiated
 */
router.post('/initiate', authenticate, validate(initiatePaymentSchema), paymentController.initiatePayment);

/**
 * @swagger
 * /api/v1/payments/confirm:
 *   post:
 *     tags: [Payments]
 *     summary: Confirm a payment
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [paymentId, providerPaymentId]
 *             properties:
 *               paymentId: { type: string }
 *               providerPaymentId: { type: string }
 *     responses:
 *       200:
 *         description: Payment confirmed
 */
router.post('/confirm', authenticate, validate(confirmPaymentSchema), paymentController.confirmPayment);

/**
 * @swagger
 * /api/v1/payments/webhook/{provider}:
 *   post:
 *     tags: [Payments]
 *     summary: Payment provider webhook
 *     parameters:
 *       - in: path
 *         name: provider
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Webhook processed
 */
router.post('/webhook/:provider', paymentController.webhook);

/**
 * @swagger
 * /api/v1/payments/{id}/status:
 *   get:
 *     tags: [Payments]
 *     summary: Get payment status
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Payment status
 */
router.get('/:id/status', authenticate, paymentController.getPaymentStatus);

export default router;
