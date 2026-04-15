import { Router } from 'express';
import * as auditController from '../../controllers/audit.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/rbac.middleware.js';
import { validate } from '../../middleware/validation.middleware.js';
import { auditLogQuerySchema } from '../../validators/audit.validator.js';

const router = Router();
router.use(authenticate, authorize('admin', 'super_admin'));

router.get('/', validate(auditLogQuerySchema), auditController.getLogs);

export default router;
