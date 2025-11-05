import { Router } from 'express';
import {
  listMyEvents,
  createEvent,
  updateEvent,
  deleteEvent,
} from './events.controller.js';
import { authMiddleware } from '../auth/middleware.js';

const router = Router();

/**
 * GET /api/events
 * List all events for the authenticated user
 */
router.get('/', authMiddleware, listMyEvents);

/**
 * POST /api/events
 * Create a new event
 */
router.post('/', authMiddleware, createEvent);

/**
 * PUT /api/events/:id
 * Update an event
 */
router.put('/:id', authMiddleware, updateEvent);

/**
 * DELETE /api/events/:id
 * Delete an event
 */
router.delete('/:id', authMiddleware, deleteEvent);

export default router;