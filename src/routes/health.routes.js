import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as healthController from '../controllers/healthController.js';

const router = Router();

router.get('/', asyncHandler(healthController.health));
router.get('/db', asyncHandler(healthController.dbHealth));

export default router;
