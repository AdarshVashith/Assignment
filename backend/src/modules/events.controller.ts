import { Request, Response } from 'express';
import { prisma } from '../db.js';
import {
  createEventSchema,
  updateEventSchema,
} from '../validation/eventSchemas.js';

export async function listMyEvents(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({
        error: { message: 'Not authenticated', code: 'NOT_AUTH' },
      });
      return;
    }

    const events = await prisma.event.findMany({
      where: { ownerId: req.user.userId },
      orderBy: { startTime: 'asc' },
    });

    res.json({ events });
  } catch (error) {
    console.error('List events error:', error);
    res.status(500).json({
      error: { message: 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
}

export async function createEvent(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({
        error: { message: 'Not authenticated', code: 'NOT_AUTH' },
      });
      return;
    }

    const parsed = createEventSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        error: {
          message: 'Validation error',
          code: 'VALIDATION_ERROR',
          details: parsed.error.errors,
        },
      });
      return;
    }

    const { title, startTime, endTime } = parsed.data;

    const event = await prisma.event.create({
      data: {
        title,
        startTime,
        endTime,
        status: 'BUSY', // Default to BUSY
        ownerId: req.user.userId,
      },
    });

    res.status(201).json({ event });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({
      error: { message: 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
}

export async function updateEvent(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({
        error: { message: 'Not authenticated', code: 'NOT_AUTH' },
      });
      return;
    }

    const { id } = req.params;

    // Check if event exists and belongs to user
    const event = await prisma.event.findUnique({ where: { id } });

    if (!event) {
      res.status(404).json({
        error: { message: 'Event not found', code: 'NOT_FOUND' },
      });
      return;
    }

    if (event.ownerId !== req.user.userId) {
      res.status(403).json({
        error: { message: 'Not authorized', code: 'FORBIDDEN' },
      });
      return;
    }

    const parsed = updateEventSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        error: {
          message: 'Validation error',
          code: 'VALIDATION_ERROR',
          details: parsed.error.errors,
        },
      });
      return;
    }

    const updatedEvent = await prisma.event.update({
      where: { id },
      data: parsed.data,
    });

    res.json({ event: updatedEvent });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({
      error: { message: 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
}

export async function deleteEvent(req: Request, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({
        error: { message: 'Not authenticated', code: 'NOT_AUTH' },
      });
      return;
    }

    const { id } = req.params;

    // Check if event exists and belongs to user
    const event = await prisma.event.findUnique({ where: { id } });

    if (!event) {
      res.status(404).json({
        error: { message: 'Event not found', code: 'NOT_FOUND' },
      });
      return;
    }

    if (event.ownerId !== req.user.userId) {
      res.status(403).json({
        error: { message: 'Not authorized', code: 'FORBIDDEN' },
      });
      return;
    }

    await prisma.event.delete({ where: { id } });

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({
      error: { message: 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
}