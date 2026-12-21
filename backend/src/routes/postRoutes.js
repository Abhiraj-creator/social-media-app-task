import { Router } from 'express';
import { commentOnPost, getPosts, likePost, publishPost } from '../controllers/postController.js';
import { requireUser } from '../middleware/requireUser.js';

const router = Router();
router.get('/', getPosts);
router.post('/', requireUser, publishPost);
router.post('/:id/like', requireUser, likePost);
router.post('/:id/comments', requireUser, commentOnPost);
export default router;
