import { Router } from 'express';
import { signup, login, getCurrentUser } from './auth.controller.js';
import { authMiddleware } from '../auth/middleware.js';

const router = Router();

/**
 * POST /api/auth/signup
 * Create a new user account
 */
router.post('/signup', signup);

/**
 * POST /api/auth/login
 * Authenticate user and receive JWT token
 */
router.post('/login', login);

/**
 * GET /api/auth/me
 * Get current authenticated user
 */
router.get('/me', authMiddleware, getCurrentUser);

export default router;