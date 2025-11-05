import { Request, Response } from 'express';
import { prisma } from '../db.js';
import {
  createSwapRequestSchema,
  swapResponseSchema,
} from '../validation/swapSchemas.js';

export async function listSwappableSlots(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({
        error: { message: 'Not authenticated', code: 'NOT_AUTH' },
      });
      return;
    }

    const { dateFrom, dateTo, ownerName } = req.query;

    const whereClause: {
      status: string;
      ownerId?: { not: string };
      startTime?: { gte: Date };
      endTime?: { lte: Date };
      owner?: { name?: { contains: string; mode: string } };
    } = {
      status: 'SWAPPABLE',
      ownerId: { not: req.user.userId }, // Exclude user's own events
    };

    // Apply date filters
    if (dateFrom) {
      whereClause.startTime = { gte: new Date(dateFrom as string) };
    }

    if (dateTo) {
      whereClause.endTime = { lte: new Date(dateTo as string) };
    }

    // Apply owner name filter
    if (ownerName) {
      whereClause.owner = {
        name: { contains: ownerName as string, mode: 'insensitive' },
      };
    }

    const slots = await prisma.event.findMany({
      where: whereClause,
      include: { owner: { select: { id: true, name: true, email: true } } },
      orderBy: { startTime: 'asc' },
    });

    res.json({ slots });
  } catch (error) {
    console.error('List swappable slots error:', error);
    res.status(500).json({
      error: { message: 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
}

export async function createSwapRequest(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({
        error: { message: 'Not authenticated', code: 'NOT_AUTH' },
      });
      return;
    }

    const parsed = createSwapRequestSchema.safeParse(req.body);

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

    const { mySlotId, theirSlotId } = parsed.data;

    // Fetch both slots
    const mySlot = await prisma.event.findUnique({ where: { id: mySlotId } });
    const theirSlot = await prisma.event.findUnique({
      where: { id: theirSlotId },
      include: { owner: true },
    });

    // Validations
    if (!mySlot) {
      res.status(404).json({
        error: { message: 'Your slot not found', code: 'MY_SLOT_NOT_FOUND' },
      });
      return;
    }

    if (!theirSlot) {
      res.status(404).json({
        error: {
          message: "Their slot not found",
          code: 'THEIR_SLOT_NOT_FOUND',
        },
      });
      return;
    }

    // Check ownership and status
    if (mySlot.ownerId !== req.user.userId) {
      res.status(403).json({
        error: {
          message: 'You do not own this slot',
          code: 'NOT_SLOT_OWNER',
        },
      });
      return;
    }

    if (mySlot.status !== 'SWAPPABLE') {
      res.status(400).json({
        error: {
          message: 'Your slot must be SWAPPABLE',
          code: 'MY_SLOT_NOT_SWAPPABLE',
        },
      });
      return;
    }

    if (theirSlot.status !== 'SWAPPABLE') {
      res.status(400).json({
        error: {
          message: "Their slot must be SWAPPABLE",
          code: 'THEIR_SLOT_NOT_SWAPPABLE',
        },
      });
      return;
    }

    if (theirSlot.ownerId === req.user.userId) {
      res.status(400).json({
        error: {
          message: 'Cannot swap with your own slot',
          code: 'SWAP_WITH_SELF',
        },
      });
      return;
    }

    // Create swap request and update statuses in transaction
    const swapRequest = await prisma.$transaction(async (tx) => {
      // Create the swap request
      const swap = await tx.swapRequest.create({
        data: {
          mySlotId,
          theirSlotId,
          requesterId: req.user!.userId,
          responderId: theirSlot.ownerId,
          status: 'PENDING',
        },
      });

      // Mark both slots as SWAP_PENDING
      await tx.event.update({
        where: { id: mySlotId },
        data: { status: 'SWAP_PENDING' },
      });

      await tx.event.update({
        where: { id: theirSlotId },
        data: { status: 'SWAP_PENDING' },
      });

      return swap;
    });

    res.status(201).json({ swapRequest });
  } catch (error) {
    console.error('Create swap request error:', error);
    res.status(500).json({
      error: { message: 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
}

export async function respondToSwapRequest(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({
        error: { message: 'Not authenticated', code: 'NOT_AUTH' },
      });
      return;
    }

    const { requestId } = req.params;
    const parsed = swapResponseSchema.safeParse(req.body);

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

    const { accept } = parsed.data;

    // Fetch swap request
    const swapRequest = await prisma.swapRequest.findUnique({
      where: { id: requestId },
      include: { mySlot: true, theirSlot: true },
    });

    if (!swapRequest) {
      res.status(404).json({
        error: {
          message: 'Swap request not found',
          code: 'SWAP_REQUEST_NOT_FOUND',
        },
      });
      return;
    }

    // Only responder can respond
    if (swapRequest.responderId !== req.user.userId) {
      res.status(403).json({
        error: { message: 'Not authorized', code: 'FORBIDDEN' },
      });
      return;
    }

    // Check request is still pending
    if (swapRequest.status !== 'PENDING') {
      res.status(400).json({
        error: {
          message: 'Swap request is no longer pending',
          code: 'SWAP_NOT_PENDING',
        },
      });
      return;
    }

    if (accept) {
      // Accept: swap owners atomically
      const updatedRequest = await prisma.$transaction(async (tx) => {
        // Swap event owners
        await tx.event.update({
          where: { id: swapRequest.mySlotId },
          data: { ownerId: swapRequest.responderId, status: 'BUSY' },
        });

        await tx.event.update({
          where: { id: swapRequest.theirSlotId },
          data: { ownerId: swapRequest.requesterId, status: 'BUSY' },
        });

        // Update swap request status
        const updated = await tx.swapRequest.update({
          where: { id: requestId },
          data: {
            status: 'ACCEPTED',
            decidedAt: new Date(),
          },
        });

        return updated;
      });

      res.json({
        message: 'Swap accepted successfully',
        swapRequest: updatedRequest,
      });
    } else {
      // Reject: revert slots to SWAPPABLE
      const updatedRequest = await prisma.$transaction(async (tx) => {
        // Revert slot statuses
        await tx.event.update({
          where: { id: swapRequest.mySlotId },
          data: { status: 'SWAPPABLE' },
        });

        await tx.event.update({
          where: { id: swapRequest.theirSlotId },
          data: { status: 'SWAPPABLE' },
        });

        // Update swap request status
        const updated = await tx.swapRequest.update({
          where: { id: requestId },
          data: {
            status: 'REJECTED',
            decidedAt: new Date(),
          },
        });

        return updated;
      });

      res.json({
        message: 'Swap rejected',
        swapRequest: updatedRequest,
      });
    }
  } catch (error) {
    console.error('Respond to swap request error:', error);
    res.status(500).json({
      error: { message: 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
}

export async function listSwapRequests(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({
        error: { message: 'Not authenticated', code: 'NOT_AUTH' },
      });
      return;
    }

    // Get both incoming and outgoing requests
    const [incoming, outgoing] = await Promise.all([
      prisma.swapRequest.findMany({
        where: { responderId: req.user.userId },
        include: {
          mySlot: { include: { owner: { select: { id: true, name: true } } } },
          theirSlot: {
            include: { owner: { select: { id: true, name: true } } },
          },
          requester: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.swapRequest.findMany({
        where: { requesterId: req.user.userId },
        include: {
          mySlot: { include: { owner: { select: { id: true, name: true } } } },
          theirSlot: {
            include: { owner: { select: { id: true, name: true } } },
          },
          responder: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    res.json({ incoming, outgoing });
  } catch (error) {
    console.error('List swap requests error:', error);
    res.status(500).json({
      error: { message: 'Internal server error', code: 'INTERNAL_ERROR' },
    });
  }
}