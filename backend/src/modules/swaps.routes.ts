import { Router } from 'express';
import {
  listSwappableSlots,
  createSwapRequest,
  respondToSwapRequest,
  listSwapRequests,
} from './swaps.controller.js';
import { authMiddleware } from '../auth/middleware.js';

const router = Router();

/**
 * GET /api/swappable-slots
 * List all SWAPPABLE slots from other users
 * Query params: dateFrom, dateTo, ownerName
 */
router.get('/slots', authMiddleware, listSwappableSlots);

/**
 * GET /api/swap-requests
 * List incoming and outgoing swap requests
 */
router.get('/requests', authMiddleware, listSwapRequests);

/**
 * POST /api/swap-request
 * Create a new swap request
 */
router.post('/request', authMiddleware, createSwapRequest);

/**
 * POST /api/swap-response/:requestId
 * Accept or reject a swap request
 */
router.post('/response/:requestId', authMiddleware, respondToSwapRequest);

export default router;