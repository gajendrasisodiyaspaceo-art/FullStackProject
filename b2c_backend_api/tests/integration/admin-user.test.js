import { jest } from '@jest/globals';
import dotenv from 'dotenv';
dotenv.config();

import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import { registerUser, createAdmin, createProduct, createCartWithItems, addAddressAndGet } from '../helpers/test.helpers.js';

const TEST_DB_URI = process.env.MONGODB_URI_TEST || 'mongodb://localhost:27017/b2c_test';

beforeAll(async () => {
  await mongoose.connect(TEST_DB_URI);
});

afterAll(async () => {
  const collections = await mongoose.connection.db.collections();
  for (const collection of collections) {
    await collection.drop().catch(() => {});
  }
  await mongoose.connection.close();
});

afterEach(async () => {
  const collections = await mongoose.connection.db.collections();
  for (const collection of collections) {
    await collection.deleteMany({});
  }
});

describe('Admin User API', () => {
  describe('GET /api/v1/admin/users/dashboard', () => {
    it('should return dashboard stats', async () => {
      const admin = await createAdmin();
      await registerUser();

      const res = await request(app)
        .get('/api/v1/admin/users/dashboard')
        .set('Authorization', `Bearer ${admin.accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeDefined();
    });

    it('should reject non-admin', async () => {
      const user = await registerUser();

      const res = await request(app)
        .get('/api/v1/admin/users/dashboard')
        .set('Authorization', `Bearer ${user.accessToken}`);

      expect(res.status).toBe(403);
    });
  });

  describe('GET /api/v1/admin/users', () => {
    it('should list users with pagination', async () => {
      const admin = await createAdmin();
      await registerUser();
      await registerUser();

      const res = await request(app)
        .get('/api/v1/admin/users')
        .set('Authorization', `Bearer ${admin.accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(2);
    });

    it('should search by name/email', async () => {
      const admin = await createAdmin();
      await registerUser({ firstName: 'UniqueSearchName' });

      const res = await request(app)
        .get('/api/v1/admin/users?search=UniqueSearchName')
        .set('Authorization', `Bearer ${admin.accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });

    it('should filter by role', async () => {
      const admin = await createAdmin();
      await registerUser();

      const res = await request(app)
        .get('/api/v1/admin/users?role=buyer')
        .set('Authorization', `Bearer ${admin.accessToken}`);

      expect(res.status).toBe(200);
      res.body.data.forEach(u => expect(u.role).toBe('buyer'));
    });

    it('should filter by isActive', async () => {
      const admin = await createAdmin();
      await registerUser();

      const res = await request(app)
        .get('/api/v1/admin/users?isActive=true')
        .set('Authorization', `Bearer ${admin.accessToken}`);

      expect(res.status).toBe(200);
      res.body.data.forEach(u => expect(u.isActive).toBe(true));
    });
  });

  describe('GET /api/v1/admin/users/:id', () => {
    it('should return user with details', async () => {
      const admin = await createAdmin();
      const user = await registerUser();

      const res = await request(app)
        .get(`/api/v1/admin/users/${user.user._id}`)
        .set('Authorization', `Bearer ${admin.accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe(user.user.email);
    });

    it('should reject invalid id', async () => {
      const admin = await createAdmin();
      const fakeId = new mongoose.Types.ObjectId().toString();

      const res = await request(app)
        .get(`/api/v1/admin/users/${fakeId}`)
        .set('Authorization', `Bearer ${admin.accessToken}`);

      expect(res.status).toBe(404);
    });
  });

  describe('PUT /api/v1/admin/users/:id/status', () => {
    it('should activate/deactivate user', async () => {
      const admin = await createAdmin();
      const user = await registerUser();

      const res = await request(app)
        .put(`/api/v1/admin/users/${user.user._id}/status`)
        .set('Authorization', `Bearer ${admin.accessToken}`)
        .send({ isActive: false });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.isActive).toBe(false);
    });

    it('should reject non-admin', async () => {
      const user = await registerUser();
      const otherUser = await registerUser();

      const res = await request(app)
        .put(`/api/v1/admin/users/${otherUser.user._id}/status`)
        .set('Authorization', `Bearer ${user.accessToken}`)
        .send({ isActive: false });

      expect(res.status).toBe(403);
    });
  });

  describe('PUT /api/v1/admin/users/:id/role', () => {
    it('should change user role', async () => {
      const admin = await createAdmin();
      const user = await registerUser();

      const res = await request(app)
        .put(`/api/v1/admin/users/${user.user._id}/role`)
        .set('Authorization', `Bearer ${admin.accessToken}`)
        .send({ role: 'admin' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.role).toBe('admin');
    });

    it('should reject invalid role', async () => {
      const admin = await createAdmin();
      const user = await registerUser();

      const res = await request(app)
        .put(`/api/v1/admin/users/${user.user._id}/role`)
        .set('Authorization', `Bearer ${admin.accessToken}`)
        .send({ role: 'invalid_role' });

      expect(res.status).toBe(400);
    });
  });
});
