import { Router } from 'express';
import * as cartController from '../controllers/cart.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validation.middleware.js';
import { addToCartSchema, updateCartItemSchema, applyCouponSchema, syncCartSchema } from '../validators/cart.validator.js';

const router = Router();
router.use(authenticate);

/**
 * @swagger
 * /api/v1/cart:
 *   get:
 *     tags: [Cart]
 *     summary: Get current user cart
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cart details
 */
router.get('/', cartController.getCart);

/**
 * @swagger
 * /api/v1/cart/summary:
 *   get:
 *     tags: [Cart]
 *     summary: Get cart summary (totals only)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cart summary
 */
router.get('/summary', cartController.getCartSummary);

/**
 * @swagger
 * /api/v1/cart/items:
 *   post:
 *     tags: [Cart]
 *     summary: Add item to cart
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [productId, quantity]
 *             properties:
 *               productId: { type: string }
 *               variantId: { type: string }
 *               quantity: { type: integer, minimum: 1 }
 *     responses:
 *       201:
 *         description: Item added to cart
 */
router.post('/items', validate(addToCartSchema), cartController.addItem);

/**
 * @swagger
 * /api/v1/cart/items/{itemId}:
 *   put:
 *     tags: [Cart]
 *     summary: Update cart item quantity
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: itemId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [quantity]
 *             properties:
 *               quantity: { type: integer, minimum: 1 }
 *     responses:
 *       200:
 *         description: Cart item updated
 */
router.put('/items/:itemId', validate(updateCartItemSchema), cartController.updateItem);

/**
 * @swagger
 * /api/v1/cart/items/{itemId}:
 *   delete:
 *     tags: [Cart]
 *     summary: Remove item from cart
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: itemId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Item removed from cart
 */
router.delete('/items/:itemId', cartController.removeItem);

/**
 * @swagger
 * /api/v1/cart:
 *   delete:
 *     tags: [Cart]
 *     summary: Clear all items from cart
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cart cleared
 */
router.delete('/', cartController.clearCart);

/**
 * @swagger
 * /api/v1/cart/coupon:
 *   post:
 *     tags: [Cart]
 *     summary: Apply coupon to cart
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [code]
 *             properties:
 *               code: { type: string }
 *     responses:
 *       200:
 *         description: Coupon applied
 */
router.post('/coupon', validate(applyCouponSchema), cartController.applyCoupon);

/**
 * @swagger
 * /api/v1/cart/coupon:
 *   delete:
 *     tags: [Cart]
 *     summary: Remove coupon from cart
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Coupon removed
 */
router.delete('/coupon', cartController.removeCoupon);

/**
 * @swagger
 * /api/v1/cart/sync:
 *   post:
 *     tags: [Cart]
 *     summary: Sync guest cart with user cart
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [items]
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     productId: { type: string }
 *                     variantId: { type: string }
 *                     quantity: { type: integer, minimum: 1 }
 *     responses:
 *       200:
 *         description: Cart synced
 */
router.post('/sync', validate(syncCartSchema), cartController.syncCart);

export default router;
