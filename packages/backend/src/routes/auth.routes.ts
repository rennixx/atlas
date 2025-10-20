import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { registerValidation, loginValidation } from '../utils/validation';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
const authController = new AuthController();

// POST /api/v1/auth/register - Register new user
router.post('/register', registerValidation, authController.register);

// POST /api/v1/auth/login - Login user
router.post('/login', loginValidation, authController.login);

// POST /api/v1/auth/refresh - Refresh access token
router.post('/refresh', authController.refreshToken);

// POST /api/v1/auth/logout - Logout user
router.post('/logout', authController.logout);

// GET /api/v1/auth/me - Get current user
router.get('/me', authenticate, authController.getCurrentUser);

export default router;
