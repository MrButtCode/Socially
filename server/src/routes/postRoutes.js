import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import {
  createPost, getFeed, getExplore, getReels, getPost, updatePost, deletePost,
} from '../controllers/postController.js';

const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);
const router = Router();

router.use(protect);
router.post('/', upload.single('media'), wrap(createPost));
router.get('/feed', wrap(getFeed));
router.get('/explore', wrap(getExplore));
router.get('/reels', wrap(getReels));
router.get('/:id', wrap(getPost));
router.put('/:id', wrap(updatePost));
router.delete('/:id', wrap(deletePost));

export default router;