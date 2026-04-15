import { Router } from 'express';
import * as wishlistController from '../controllers/wishlist.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();
router.use(authenticate);

/**
 * @swagger
 * /api/v1/wishlist:
 *   get:
 *     tags: [Wishlist]
 *     summary: Get user wishlist
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Wishlist items
 */
router.get('/', wishlistController.getWishlist);

/**
 * @swagger
 * /api/v1/wishlist/{productId}:
 *   post:
 *     tags: [Wishlist]
 *     summary: Add product to wishlist
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       201:
 *         description: Product added to wishlist
 */
router.post('/:productId', wishlistController.addItem);

/**
 * @swagger
 * /api/v1/wishlist/{productId}:
 *   delete:
 *     tags: [Wishlist]
 *     summary: Remove product from wishlist
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Product removed from wishlist
 */
router.delete('/:productId', wishlistController.removeItem);

/**
 * @swagger
 * /api/v1/wishlist/{productId}/move-to-cart:
 *   post:
 *     tags: [Wishlist]
 *     summary: Move product from wishlist to cart
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Product moved to cart
 */
router.post('/:productId/move-to-cart', wishlistController.moveToCart);

export default router;
