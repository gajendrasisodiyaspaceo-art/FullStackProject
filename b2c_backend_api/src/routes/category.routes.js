import { Router } from 'express';
import * as categoryController from '../controllers/category.controller.js';

const router = Router();

/**
 * @swagger
 * /api/v1/categories:
 *   get:
 *     tags: [Categories]
 *     summary: Get category tree
 *     responses:
 *       200:
 *         description: Category tree
 */
router.get('/', categoryController.getCategories);

/**
 * @swagger
 * /api/v1/categories/{slug}:
 *   get:
 *     tags: [Categories]
 *     summary: Get category by slug
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Category detail
 */
router.get('/:slug', categoryController.getCategoryBySlug);

/**
 * @swagger
 * /api/v1/categories/{id}/products:
 *   get:
 *     tags: [Categories]
 *     summary: Get products by category
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *       - in: query
 *         name: sort
 *         schema: { type: string, enum: [price_asc, price_desc, newest, rating, popular] }
 *     responses:
 *       200:
 *         description: Products list
 */
router.get('/:id/products', categoryController.getCategoryProducts);

export default router;
