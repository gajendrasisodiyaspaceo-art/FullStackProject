import { Router } from 'express';
import * as adminController from '../../controllers/admin.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/rbac.middleware.js';
import { validate } from '../../middleware/validation.middleware.js';
import { userListQuerySchema, updateUserStatusSchema, updateUserRoleSchema } from '../../validators/admin.validator.js';

const router = Router();
router.use(authenticate, authorize('admin', 'super_admin'));

router.get('/dashboard', adminController.getDashboardStats);
router.get('/', validate(userListQuerySchema), adminController.getUsers);
router.get('/:id', adminController.getUserById);
router.put('/:id/status', validate(updateUserStatusSchema), adminController.updateUserStatus);
router.put('/:id/role', validate(updateUserRoleSchema), adminController.updateUserRole);

export default router;
