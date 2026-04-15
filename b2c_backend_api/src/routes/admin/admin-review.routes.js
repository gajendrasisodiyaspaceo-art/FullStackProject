import { Router } from 'express';
import * as reviewController from '../../controllers/review.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/rbac.middleware.js';
import { validate } from '../../middleware/validation.middleware.js';
import { reviewListQuerySchema } from '../../validators/review.validator.js';

const router = Router();
router.use(authenticate, authorize('admin', 'super_admin'));

router.get('/', validate(reviewListQuerySchema), reviewController.adminGetAll);
router.put('/:id/approve', reviewController.adminApprove);
router.delete('/:id', reviewController.adminReject);

export default router;
