import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import { createApp } from '../server.js';
import { prisma } from '../db.js';

const app = createApp();

describe('Events Routes', () => {
  let token: string;
  let userId: string;
  let eventId: string;

  beforeAll(async () => {
    // Clean up
    await prisma.swapRequest.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    // Create user and get token
    const signupRes = await request(app)
      .post('/api/auth/signup')
      .send({
        name: 'Event Test User',
        email: 'events@example.com',
        password: 'TestPass123',
      });

    token = signupRes.body.token;
    userId = signupRes.body.user.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('POST /api/events', () => {
    it('should create a new event with valid data', async () => {
      const startTime = new Date();
      const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); // +1 hour

      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Team Meeting',
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
        });

      expect(response.status).toBe(201);
      expect(response.body.event).toEqual(
        expect.objectContaining({
          title: 'Team Meeting',
          status: 'BUSY',
          ownerId: userId,
        }),
      );
      eventId = response.body.event.id;
    });

    it('should reject event with end time before start time', async () => {
      const endTime = new Date();
      const startTime = new Date(endTime.getTime() + 60 * 60 * 1000);

      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Invalid Event',
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
        });

      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject without authentication', async () => {
      const startTime = new Date();
      const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

      const response = await request(app)
        .post('/api/events')
        .send({
          title: 'Team Meeting',
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
        });

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/events', () => {
    it('should return user events', async () => {
      const response = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.events)).toBe(true);
      expect(response.body.events.length).toBeGreaterThan(0);
    });

    it('should reject without authentication', async () => {
      const response = await request(app).get('/api/events');

      expect(response.status).toBe(401);
    });
  });

  describe('PUT /api/events/:id', () => {
    it('should update event status to SWAPPABLE', async () => {
      const response = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ status: 'SWAPPABLE' });

      expect(response.status).toBe(200);
      expect(response.body.event.status).toBe('SWAPPABLE');
    });

    it('should reject update from non-owner', async () => {
      // Create another user
      const otherUserRes = await request(app)
        .post('/api/auth/signup')
        .send({
          name: 'Other User',
          email: 'other@example.com',
          password: 'TestPass123',
        });

      const otherToken = otherUserRes.body.token;

      const response = await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${otherToken}`)
        .send({ status: 'BUSY' });

      expect(response.status).toBe(403);
      expect(response.body.error.code).toBe('FORBIDDEN');
    });
  });

  describe('DELETE /api/events/:id', () => {
    let deleteEventId: string;

    beforeAll(async () => {
      // Create event to delete
      const startTime = new Date();
      const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: 'Event to Delete',
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
        });

      deleteEventId = response.body.event.id;
    });

    it('should delete own event', async () => {
      const response = await request(app)
        .delete(`/api/events/${deleteEventId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);

      // Verify deleted
      const getRes = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${token}`);

      const deletedEvent = getRes.body.events.find(
        (e: { id: string }) => e.id === deleteEventId,
      );
      expect(deletedEvent).toBeUndefined();
    });
  });
});