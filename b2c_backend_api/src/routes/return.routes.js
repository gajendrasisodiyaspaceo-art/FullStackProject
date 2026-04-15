import { Router } from 'express';
import * as returnController from '../controllers/return.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validation.middleware.js';
import { createReturnSchema, returnListQuerySchema } from '../validators/return.validator.js';

const router = Router();
router.use(authenticate);

router.post('/', validate(createReturnSchema), returnController.createReturn);
router.get('/', validate(returnListQuerySchema), returnController.getUserReturns);
router.get('/:returnNumber', returnController.getReturnByNumber);

export default router;
