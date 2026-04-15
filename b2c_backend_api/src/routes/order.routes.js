import { Router } from 'express';
import * as orderController from '../controllers/order.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validation.middleware.js';
import { placeOrderSchema, orderListQuerySchema } from '../validators/order.validator.js';

const router = Router();
router.use(authenticate);

/**
 * @swagger
 * /api/v1/orders:
 *   post:
 *     tags: [Orders]
 *     summary: Place a new order
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [shippingAddressId, paymentMethod]
 *             properties:
 *               shippingAddressId: { type: string }
 *               paymentMethod: { type: string }
 *               notes: { type: string }
 *     responses:
 *       201:
 *         description: Order placed
 */
router.post('/', validate(placeOrderSchema), orderController.placeOrder);

/**
 * @swagger
 * /api/v1/orders:
 *   get:
 *     tags: [Orders]
 *     summary: List user orders
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *       - in: query
 *         name: status
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: User orders list
 */
router.get('/', validate(orderListQuerySchema), orderController.getOrders);

/**
 * @swagger
 * /api/v1/orders/{orderNumber}:
 *   get:
 *     tags: [Orders]
 *     summary: Get order by order number
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderNumber
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Order detail
 */
router.get('/:orderNumber', orderController.getOrderByNumber);

/**
 * @swagger
 * /api/v1/orders/{orderNumber}/cancel:
 *   put:
 *     tags: [Orders]
 *     summary: Cancel an order
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderNumber
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Order cancelled
 */
router.put('/:orderNumber/cancel', orderController.cancelOrder);

/**
 * @swagger
 * /api/v1/orders/{orderNumber}/track:
 *   get:
 *     tags: [Orders]
 *     summary: Track an order
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderNumber
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Order tracking info
 */
router.get('/:orderNumber/track', orderController.trackOrder);

export default router;
