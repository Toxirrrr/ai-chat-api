import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as chatController from '../controllers/chatController.js';

const router = Router();

// Static paths must be declared before the dynamic ":id" route.
router.get('/search', asyncHandler(chatController.search));
router.get('/stats', asyncHandler(chatController.stats));

router.post('/', asyncHandler(chatController.create));
router.get('/', asyncHandler(chatController.list));
router.get('/:id', asyncHandler(chatController.getOne));
router.patch('/:id/favorite', asyncHandler(chatController.favorite));
router.delete('/:id', asyncHandler(chatController.remove));

export default router;
