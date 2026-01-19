import { Router } from 'express';
import { authController } from '../controllers/authController';
import { authenticate } from '../middleware/authenticate';

const router = Router();

// OAuth routes
router.get('/auth/google', authController.googleAuth.bind(authController));
router.get('/auth/google/callback', authController.googleCallback.bind(authController));
router.post('/auth/logout', authenticate, authController.logout.bind(authController));
router.get('/auth/status', authenticate, authController.getStatus.bind(authController));

export default router;
