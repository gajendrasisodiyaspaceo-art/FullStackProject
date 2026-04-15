import { Router } from 'express';
import * as productController from '../../controllers/product.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/rbac.middleware.js';
import { validate } from '../../middleware/validation.middleware.js';
import { auditLog } from '../../middleware/audit.middleware.js';
import { uploadMultiple } from '../../middleware/upload.middleware.js';
import { createProductSchema, updateProductSchema, createVariantSchema, updateVariantSchema } from '../../validators/product.validator.js';

const router = Router();
router.use(authenticate, authorize('admin', 'super_admin'));

/**
 * @swagger
 * /api/v1/admin/products:
 *   get:
 *     tags: [Admin - Products]
 *     summary: List all products (admin)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Products list
 */
router.get('/', productController.adminGetProducts);

/**
 * @swagger
 * /api/v1/admin/products:
 *   post:
 *     tags: [Admin - Products]
 *     summary: Create product
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Product created
 */
router.post('/', validate(createProductSchema), auditLog('product.create', 'Product'), productController.createProduct);

/**
 * @swagger
 * /api/v1/admin/products/{id}:
 *   get:
 *     tags: [Admin - Products]
 *     summary: Get product detail (admin)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Product detail
 */
router.get('/:id', productController.adminGetProduct);

/**
 * @swagger
 * /api/v1/admin/products/{id}:
 *   put:
 *     tags: [Admin - Products]
 *     summary: Update product
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Product updated
 */
router.put('/:id', validate(updateProductSchema), auditLog('product.update', 'Product'), productController.updateProduct);

/**
 * @swagger
 * /api/v1/admin/products/{id}:
 *   delete:
 *     tags: [Admin - Products]
 *     summary: Delete product
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Product deleted
 */
router.delete('/:id', auditLog('product.delete', 'Product'), productController.deleteProduct);

/**
 * @swagger
 * /api/v1/admin/products/{id}/publish:
 *   put:
 *     tags: [Admin - Products]
 *     summary: Publish/unpublish product
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Product publish status updated
 */
router.put('/:id/publish', auditLog('product.publish', 'Product'), productController.publishProduct);

/**
 * @swagger
 * /api/v1/admin/products/{id}/variants:
 *   post:
 *     tags: [Admin - Products]
 *     summary: Add product variant
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Variant created
 */
router.post('/:id/variants', validate(createVariantSchema), productController.addVariant);

/**
 * @swagger
 * /api/v1/admin/products/{id}/variants/{variantId}:
 *   put:
 *     tags: [Admin - Products]
 *     summary: Update product variant
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Variant updated
 */
router.put('/:id/variants/:variantId', validate(updateVariantSchema), productController.updateVariant);

/**
 * @swagger
 * /api/v1/admin/products/{id}/variants/{variantId}:
 *   delete:
 *     tags: [Admin - Products]
 *     summary: Delete product variant
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Variant deleted
 */
router.delete('/:id/variants/:variantId', productController.deleteVariant);

/**
 * @swagger
 * /api/v1/admin/products/{id}/images:
 *   post:
 *     tags: [Admin - Products]
 *     summary: Upload product images
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Images uploaded
 */
router.post('/:id/images', uploadMultiple('images', 10), productController.uploadImages);

/**
 * @swagger
 * /api/v1/admin/products/{id}/images/{imageId}:
 *   delete:
 *     tags: [Admin - Products]
 *     summary: Delete product image
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Image deleted
 */
router.delete('/:id/images/:imageId', productController.deleteImage);

export default router;
