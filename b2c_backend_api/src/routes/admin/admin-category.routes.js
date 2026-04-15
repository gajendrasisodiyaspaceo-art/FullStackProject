import { Router } from 'express';
import * as categoryController from '../../controllers/category.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/rbac.middleware.js';
import { validate } from '../../middleware/validation.middleware.js';
import { auditLog } from '../../middleware/audit.middleware.js';
import { createCategorySchema, updateCategorySchema, reorderCategoriesSchema } from '../../validators/category.validator.js';

const router = Router();
router.use(authenticate, authorize('admin', 'super_admin'));

/**
 * @swagger
 * /api/v1/admin/categories:
 *   get:
 *     tags: [Admin - Categories]
 *     summary: List all categories (including inactive)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Categories list
 */
router.get('/', categoryController.getAllCategories);

/**
 * @swagger
 * /api/v1/admin/categories:
 *   post:
 *     tags: [Admin - Categories]
 *     summary: Create category
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Category created
 */
router.post('/', validate(createCategorySchema), auditLog('category.create', 'Category'), categoryController.createCategory);

/**
 * @swagger
 * /api/v1/admin/categories/{id}:
 *   put:
 *     tags: [Admin - Categories]
 *     summary: Update category
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Category updated
 */
router.put('/:id', validate(updateCategorySchema), auditLog('category.update', 'Category'), categoryController.updateCategory);

/**
 * @swagger
 * /api/v1/admin/categories/{id}:
 *   delete:
 *     tags: [Admin - Categories]
 *     summary: Delete category
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Category deleted
 */
router.delete('/:id', auditLog('category.delete', 'Category'), categoryController.deleteCategory);

/**
 * @swagger
 * /api/v1/admin/categories/reorder:
 *   put:
 *     tags: [Admin - Categories]
 *     summary: Reorder categories
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Categories reordered
 */
router.put('/reorder', validate(reorderCategoriesSchema), categoryController.reorderCategories);

export default router;
