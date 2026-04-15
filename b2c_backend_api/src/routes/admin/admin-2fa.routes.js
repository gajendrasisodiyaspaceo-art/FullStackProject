import { Router } from 'express';
import * as twoFactorController from '../../controllers/twoFactor.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { authorize } from '../../middleware/rbac.middleware.js';
import { validate } from '../../middleware/validation.middleware.js';
import { enable2FASchema } from '../../validators/auth.validator.js';

const router = Router();
router.use(authenticate, authorize('admin', 'super_admin'));

router.get('/status', twoFactorController.getStatus);
router.post('/setup', twoFactorController.setup);
router.post('/enable', validate(enable2FASchema), twoFactorController.enable);
router.post('/disable', twoFactorController.disable);
router.post('/recovery-codes', twoFactorController.regenerateCodes);

export default router;
