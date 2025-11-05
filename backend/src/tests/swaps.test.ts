import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import { createApp } from '../server.js';
import { prisma } from '../db.js';

const app = createApp();

describe('Swaps Routes', () => {
  let aliceToken: string;
  let aliceId: string;
  let bobToken: string;
  let bobId: string;
  let aliceSlotId: string;
  let bobSlotId: string;

  beforeAll(async () => {
    // Clean up
    await prisma.swapRequest.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    // Create Alice
    const aliceRes = await request(app)
      .post('/api/auth/signup')
      .send({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'AlicePass123',
      });

    aliceToken = aliceRes.body.token;
    aliceId = aliceRes.body.user.id;

    // Create Bob
    const bobRes = await request(app)
      .post('/api/auth/signup')
      .send({
        name: 'Bob',
        email: 'bob@example.com',
        password: 'BobPass123',
      });

    bobToken = bobRes.body.token;
    bobId = bobRes.body.user.id;

    // Create Alice's slot
    const startTime = new Date();
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

    const aliceEventRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({
        title: "Alice's Slot",
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
      });

    aliceSlotId = aliceEventRes.body.event.id;

    // Mark as SWAPPABLE
    await request(app)
      .put(`/api/events/${aliceSlotId}`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ status: 'SWAPPABLE' });

    // Create Bob's slot
    const bobStartTime = new Date(startTime.getTime() + 24 * 60 * 60 * 1000); // +1 day
    const bobEndTime = new Date(bobStartTime.getTime() + 60 * 60 * 1000);

    const bobEventRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${bobToken}`)
      .send({
        title: "Bob's Slot",
        startTime: bobStartTime.toISOString(),
        endTime: bobEndTime.toISOString(),
      });

    bobSlotId = bobEventRes.body.event.id;

    // Mark as SWAPPABLE
    await request(app)
      .put(`/api/events/${bobSlotId}`)
      .set('Authorization', `Bearer ${bobToken}`)
      .send({ status: 'SWAPPABLE' });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('GET /api/swappable-slots', () => {
    it('should list swappable slots excluding own', async () => {
      const response = await request(app)
        .get('/api/swappable-slots')
        .set('Authorization', `Bearer ${aliceToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.slots)).toBe(true);

      // Should have Bob's slot but not Alice's
      const hasAliceSlot = response.body.slots.some(
        (s: { id: string }) => s.id === aliceSlotId,
      );
      const hasBobSlot = response.body.slots.some(
        (s: { id: string }) => s.id === bobSlotId,
      );

      expect(hasAliceSlot).toBe(false);
      expect(hasBobSlot).toBe(true);
    });
  });

  describe('POST /api/swap-request', () => {
    let swapRequestId: string;

    it('should create swap request and set both slots to SWAP_PENDING', async () => {
      const response = await request(app)
        .post('/api/swap-request')
        .set('Authorization', `Bearer ${aliceToken}`)
        .send({
          mySlotId: aliceSlotId,
          theirSlotId: bobSlotId,
        });

      expect(response.status).toBe(201);
      expect(response.body.swapRequest).toEqual(
        expect.objectContaining({
          mySlotId: aliceSlotId,
          theirSlotId: bobSlotId,
          requesterId: aliceId,
          responderId: bobId,
          status: 'PENDING',
        }),
      );

      swapRequestId = response.body.swapRequest.id;

      // Verify both events are SWAP_PENDING
      const eventsRes = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${aliceToken}`);

      const aliceEvent = eventsRes.body.events.find(
        (e: { id: string }) => e.id === aliceSlotId,
      );
      expect(aliceEvent.status).toBe('SWAP_PENDING');

      const bobEventsRes = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${bobToken}`);

      const bobEvent = bobEventsRes.body.events.find(
        (e: { id: string }) => e.id === bobSlotId,
      );
      expect(bobEvent.status).toBe('SWAP_PENDING');
    });

    it('should not allow swap with non-SWAPPABLE slot', async () => {
      // Try to create another request with same slots
      const response = await request(app)
        .post('/api/swap-request')
        .set('Authorization', `Bearer ${aliceToken}`)
        .send({
          mySlotId: aliceSlotId,
          theirSlotId: bobSlotId,
        });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('MY_SLOT_NOT_SWAPPABLE');
    });

    describe('POST /api/swap-response/:requestId', () => {
      it('should accept swap and swap event owners atomically', async () => {
        const response = await request(app)
          .post(`/api/swap-response/${swapRequestId}`)
          .set('Authorization', `Bearer ${bobToken}`)
          .send({ accept: true });

        expect(response.status).toBe(200);
        expect(response.body.swapRequest.status).toBe('ACCEPTED');

        // Verify owners swapped and events are BUSY
        const aliceEventsRes = await request(app)
          .get('/api/events')
          .set('Authorization', `Bearer ${aliceToken}`);

        const originalBobEvent = aliceEventsRes.body.events.find(
          (e: { id: string }) => e.id === bobSlotId,
        );
        expect(originalBobEvent.ownerId).toBe(aliceId);
        expect(originalBobEvent.status).toBe('BUSY');

        const bobEventsRes = await request(app)
          .get('/api/events')
          .set('Authorization', `Bearer ${bobToken}`);

        const originalAliceEvent = bobEventsRes.body.events.find(
          (e: { id: string }) => e.id === aliceSlotId,
        );
        expect(originalAliceEvent.ownerId).toBe(bobId);
        expect(originalAliceEvent.status).toBe('BUSY');
      });

      it('should reject swap if not responder', async () => {
        // Create new slots for another test
        const startTime = new Date(
          new Date().getTime() + 48 * 60 * 60 * 1000,
        ); // +2 days
        const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

        const event1Res = await request(app)
          .post('/api/events')
          .set('Authorization', `Bearer ${aliceToken}`)
          .send({
            title: "Alice's 2nd Slot",
            startTime: startTime.toISOString(),
            endTime: endTime.toISOString(),
          });

        const slotId1 = event1Res.body.event.id;

        await request(app)
          .put(`/api/events/${slotId1}`)
          .set('Authorization', `Bearer ${aliceToken}`)
          .send({ status: 'SWAPPABLE' });

        const event2Res = await request(app)
          .post('/api/events')
          .set('Authorization', `Bearer ${bobToken}`)
          .send({
            title: "Bob's 2nd Slot",
            startTime: startTime.toISOString(),
            endTime: endTime.toISOString(),
          });

        const slotId2 = event2Res.body.event.id;

        await request(app)
          .put(`/api/events/${slotId2}`)
          .set('Authorization', `Bearer ${bobToken}`)
          .send({ status: 'SWAPPABLE' });

        const swapRes = await request(app)
          .post('/api/swap-request')
          .set('Authorization', `Bearer ${aliceToken}`)
          .send({
            mySlotId: slotId1,
            theirSlotId: slotId2,
          });

        const newSwapRequestId = swapRes.body.swapRequest.id;

        // Create another user
        const charlieRes = await request(app)
          .post('/api/auth/signup')
          .send({
            name: 'Charlie',
            email: 'charlie@example.com',
            password: 'CharliePass123',
          });

        const charlieToken = charlieRes.body.token;

        // Charlie tries to respond (not the responder)
        const rejectRes = await request(app)
          .post(`/api/swap-response/${newSwapRequestId}`)
          .set('Authorization', `Bearer ${charlieToken}`)
          .send({ accept: true });

        expect(rejectRes.status).toBe(403);
      });

      it('should reject swap and revert slots to SWAPPABLE', async () => {
        // Create new slots for reject test
        const startTime = new Date(
          new Date().getTime() + 72 * 60 * 60 * 1000,
        ); // +3 days
        const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

        const event1Res = await request(app)
          .post('/api/events')
          .set('Authorization', `Bearer ${aliceToken}`)
          .send({
            title: "Alice's 3rd Slot",
            startTime: startTime.toISOString(),
            endTime: endTime.toISOString(),
          });

        const slotId1 = event1Res.body.event.id;

        await request(app)
          .put(`/api/events/${slotId1}`)
          .set('Authorization', `Bearer ${aliceToken}`)
          .send({ status: 'SWAPPABLE' });

        const event2Res = await request(app)
          .post('/api/events')
          .set('Authorization', `Bearer ${bobToken}`)
          .send({
            title: "Bob's 3rd Slot",
            startTime: startTime.toISOString(),
            endTime: endTime.toISOString(),
          });

        const slotId2 = event2Res.body.event.id;

        await request(app)
          .put(`/api/events/${slotId2}`)
          .set('Authorization', `Bearer ${bobToken}`)
          .send({ status: 'SWAPPABLE' });

        const swapRes = await request(app)
          .post('/api/swap-request')
          .set('Authorization', `Bearer ${aliceToken}`)
          .send({
            mySlotId: slotId1,
            theirSlotId: slotId2,
          });

        const rejectSwapRequestId = swapRes.body.swapRequest.id;

        // Bob rejects
        const response = await request(app)
          .post(`/api/swap-response/${rejectSwapRequestId}`)
          .set('Authorization', `Bearer ${bobToken}`)
          .send({ accept: false });

        expect(response.status).toBe(200);
        expect(response.body.swapRequest.status).toBe('REJECTED');

        // Verify slots are back to SWAPPABLE
        const aliceEventsRes = await request(app)
          .get('/api/events')
          .set('Authorization', `Bearer ${aliceToken}`);

        const aliceEvent = aliceEventsRes.body.events.find(
          (e: { id: string }) => e.id === slotId1,
        );
        expect(aliceEvent.status).toBe('SWAPPABLE');

        const bobEventsRes = await request(app)
          .get('/api/events')
          .set('Authorization', `Bearer ${bobToken}`);

        const bobEvent = bobEventsRes.body.events.find(
          (e: { id: string }) => e.id === slotId2,
        );
        expect(bobEvent.status).toBe('SWAPPABLE');
      });
    });
  });

  describe('GET /api/swap-requests', () => {
    it('should return incoming and outgoing swap requests', async () => {
      const response = await request(app)
        .get('/api/swap-requests')
        .set('Authorization', `Bearer ${aliceToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.incoming)).toBe(true);
      expect(Array.isArray(response.body.outgoing)).toBe(true);
    });
  });
});