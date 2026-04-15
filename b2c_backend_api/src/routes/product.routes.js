import { Router } from 'express';
import * as productController from '../controllers/product.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validation.middleware.js';
import { submitReviewSchema, productListQuerySchema } from '../validators/product.validator.js';

const router = Router();

/**
 * @swagger
 * /api/v1/products:
 *   get:
 *     tags: [Products]
 *     summary: List products (paginated, filtered)
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *       - in: query
 *         name: sort
 *         schema: { type: string, enum: [price_asc, price_desc, newest, rating, popular] }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Products list
 */
router.get('/', validate(productListQuerySchema), productController.getProducts);

/**
 * @swagger
 * /api/v1/products/featured:
 *   get:
 *     tags: [Products]
 *     summary: Get featured products
 *     responses:
 *       200:
 *         description: Featured products
 */
router.get('/featured', productController.getFeaturedProducts);

/**
 * @swagger
 * /api/v1/products/deals:
 *   get:
 *     tags: [Products]
 *     summary: Get deal of the day products
 *     responses:
 *       200:
 *         description: Deal products
 */
router.get('/deals', productController.getDeals);

/**
 * @swagger
 * /api/v1/products/search/suggest:
 *   get:
 *     tags: [Products]
 *     summary: Auto-suggest search
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Search suggestions
 */
router.get('/search/suggest', productController.searchSuggest);

/**
 * @swagger
 * /api/v1/products/id/{id}:
 *   get:
 *     tags: [Products]
 *     summary: Get product detail by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Product detail
 */
router.get('/id/:id', productController.getProductById);

/**
 * @swagger
 * /api/v1/products/{slug}:
 *   get:
 *     tags: [Products]
 *     summary: Get product detail by slug
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Product detail
 */
router.get('/:slug', productController.getProductBySlug);

/**
 * @swagger
 * /api/v1/products/{id}/variants:
 *   get:
 *     tags: [Products]
 *     summary: Get product variants
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Product variants
 */
router.get('/:id/variants', productController.getProductVariants);

/**
 * @swagger
 * /api/v1/products/{id}/reviews:
 *   get:
 *     tags: [Products]
 *     summary: Get product reviews
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Product reviews
 */
router.get('/:id/reviews', productController.getProductReviews);

/**
 * @swagger
 * /api/v1/products/{id}/reviews:
 *   post:
 *     tags: [Products]
 *     summary: Submit a product review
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
 *             required: [rating]
 *             properties:
 *               rating: { type: integer, min: 1, max: 5 }
 *               title: { type: string }
 *               comment: { type: string }
 *               images: { type: array, items: { type: string } }
 *     responses:
 *       201:
 *         description: Review submitted
 */
router.post('/:id/reviews', authenticate, validate(submitReviewSchema), productController.submitReview);

export default router;
