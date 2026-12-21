import { Router } from 'express';
import { getCurrentUser, logInUser, signUpUser } from '../controllers/authController.js';
import { requireUser } from '../middleware/requireUser.js';

const router = Router();
router.post('/signup', signUpUser);
router.post('/login', logInUser);
router.get('/me', requireUser, getCurrentUser);
export default router;
