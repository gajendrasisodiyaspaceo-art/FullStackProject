import { Router } from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import productRoutes from './product.routes.js';
import categoryRoutes from './category.routes.js';
import cartRoutes from './cart.routes.js';
import wishlistRoutes from './wishlist.routes.js';
import orderRoutes from './order.routes.js';
import paymentRoutes from './payment.routes.js';
import returnRoutes from './return.routes.js';
import notificationRoutes from './notification.routes.js';
import uploadRoutes from './upload.routes.js';
import adminProductRoutes from './admin/admin-product.routes.js';
import adminCategoryRoutes from './admin/admin-category.routes.js';
import adminOrderRoutes from './admin/admin-order.routes.js';
import adminCouponRoutes from './admin/admin-coupon.routes.js';
import adminUserRoutes from './admin/admin-user.routes.js';
import adminReviewRoutes from './admin/admin-review.routes.js';
import adminReturnRoutes from './admin/admin-return.routes.js';
import adminAuditRoutes from './admin/admin-audit.routes.js';
import admin2FARoutes from './admin/admin-2fa.routes.js';

const router = Router();

// Public / Buyer routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/products', productRoutes);
router.use('/categories', categoryRoutes);
router.use('/cart', cartRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/orders', orderRoutes);
router.use('/payments', paymentRoutes);
router.use('/returns', returnRoutes);
router.use('/notifications', notificationRoutes);
router.use('/upload', uploadRoutes);

// Admin routes
router.use('/admin/products', adminProductRoutes);
router.use('/admin/categories', adminCategoryRoutes);
router.use('/admin/orders', adminOrderRoutes);
router.use('/admin/coupons', adminCouponRoutes);
router.use('/admin/users', adminUserRoutes);
router.use('/admin/reviews', adminReviewRoutes);
router.use('/admin/returns', adminReturnRoutes);
router.use('/admin/audit-logs', adminAuditRoutes);
router.use('/admin/2fa', admin2FARoutes);

// Health check
router.get('/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    },
  });
});

export default router;
