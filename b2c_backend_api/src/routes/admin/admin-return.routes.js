import { Router } from 'express';
import * as returnController from '../../controllers/return.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/rbac.middleware.js';
import { validate } from '../../middleware/validation.middleware.js';
import { returnListQuerySchema, updateReturnStatusSchema } from '../../validators/return.validator.js';

const router = Router();
router.use(authenticate, authorize('admin', 'super_admin'));

router.get('/', validate(returnListQuerySchema), returnController.adminGetAll);
router.get('/:id', returnController.adminGetById);
router.put('/:id/status', validate(updateReturnStatusSchema), returnController.adminUpdateStatus);

export default router;
