import { Router } from 'express';
import * as couponController from '../../controllers/coupon.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/rbac.middleware.js';
import { validate } from '../../middleware/validation.middleware.js';
import { createCouponSchema, updateCouponSchema } from '../../validators/coupon.validator.js';

const router = Router();
router.use(authenticate, authorize('admin', 'super_admin'));

/**
 * @swagger
 * /api/v1/admin/coupons:
 *   get:
 *     tags: [Admin - Coupons]
 *     summary: List all coupons (admin)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Coupons list
 */
router.get('/', couponController.getAll);

/**
 * @swagger
 * /api/v1/admin/coupons/{id}:
 *   get:
 *     tags: [Admin - Coupons]
 *     summary: Get a coupon by ID (admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Coupon details
 */
router.get('/:id', couponController.getById);

/**
 * @swagger
 * /api/v1/admin/coupons:
 *   post:
 *     tags: [Admin - Coupons]
 *     summary: Create a coupon (admin)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [code, type, value, startDate, endDate]
 *             properties:
 *               code: { type: string }
 *               type: { type: string, enum: [percentage, fixed, free_shipping] }
 *               value: { type: number }
 *               minOrderAmount: { type: number }
 *               maxDiscount: { type: number }
 *               usageLimit: { type: integer }
 *               perUserLimit: { type: integer }
 *               startDate: { type: string, format: date-time }
 *               endDate: { type: string, format: date-time }
 *               isActive: { type: boolean }
 *     responses:
 *       201:
 *         description: Coupon created
 */
router.post('/', validate(createCouponSchema), couponController.create);

/**
 * @swagger
 * /api/v1/admin/coupons/{id}:
 *   put:
 *     tags: [Admin - Coupons]
 *     summary: Update a coupon (admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Coupon updated
 */
router.put('/:id', validate(updateCouponSchema), couponController.update);

/**
 * @swagger
 * /api/v1/admin/coupons/{id}:
 *   delete:
 *     tags: [Admin - Coupons]
 *     summary: Delete a coupon (admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Coupon deleted
 */
router.delete('/:id', couponController.remove);

export default router;
