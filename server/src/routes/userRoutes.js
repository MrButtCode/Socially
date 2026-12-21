import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { getUserPosts } from '../controllers/postController.js';
import {
  getProfile, updateMe, searchUsers, getSuggestions,
  followUser, unfollowUser, getFollowers, getFollowing,
} from '../controllers/userController.js';

const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);
const router = Router();

router.use(protect);
router.get('/search', wrap(searchUsers));
router.get('/suggestions', wrap(getSuggestions));
router.put('/me', wrap(updateMe));
router.post('/:id/follow', wrap(followUser));
router.delete('/:id/follow', wrap(unfollowUser));
router.get('/:id/followers', wrap(getFollowers));
router.get('/:id/following', wrap(getFollowing));
router.get('/:username/posts', wrap(getUserPosts));
router.get('/:username', wrap(getProfile));

export default router;