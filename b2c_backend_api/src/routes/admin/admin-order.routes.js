import { Router } from 'express';
import * as orderController from '../../controllers/order.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/rbac.middleware.js';
import { validate } from '../../middleware/validation.middleware.js';
import { updateOrderStatusSchema, addTrackingSchema } from '../../validators/order.validator.js';

const router = Router();
router.use(authenticate, authorize('admin', 'super_admin'));

/**
 * @swagger
 * /api/v1/admin/orders:
 *   get:
 *     tags: [Admin - Orders]
 *     summary: List all orders (admin)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Orders list
 */
router.get('/', orderController.adminGetAll);

/**
 * @swagger
 * /api/v1/admin/orders/{id}:
 *   get:
 *     tags: [Admin - Orders]
 *     summary: Get order detail (admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Order detail
 */
router.get('/:id', orderController.adminGetById);

/**
 * @swagger
 * /api/v1/admin/orders/{id}/status:
 *   put:
 *     tags: [Admin - Orders]
 *     summary: Update order status (admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status: { type: string }
 *               note: { type: string }
 *     responses:
 *       200:
 *         description: Order status updated
 */
router.put('/:id/status', validate(updateOrderStatusSchema), orderController.adminUpdateStatus);

/**
 * @swagger
 * /api/v1/admin/orders/{id}/tracking:
 *   put:
 *     tags: [Admin - Orders]
 *     summary: Add tracking info to order (admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [trackingNumber, courierName]
 *             properties:
 *               trackingNumber: { type: string }
 *               courierName: { type: string }
 *               courierTrackingUrl: { type: string }
 *               estimatedDelivery: { type: string }
 *     responses:
 *       200:
 *         description: Tracking info added
 */
router.put('/:id/tracking', validate(addTrackingSchema), orderController.adminAddTracking);

export default router;
