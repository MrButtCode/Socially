import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { getUserPosts } from '../controllers/postController.js';

const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);
const router = Router();

router.get('/:username/posts', protect, wrap(getUserPosts));

export default router;