import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { deleteComment } from '../controllers/engagementController.js';

const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);
const router = Router();

router.delete('/:id', protect, wrap(deleteComment));

export default router;