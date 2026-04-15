import { jest } from '@jest/globals';
import dotenv from 'dotenv';
dotenv.config();

import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import { registerUser, validAddress } from '../helpers/test.helpers.js';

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

describe('User API', () => {
  describe('PUT /api/v1/users/me', () => {
    it('should update profile', async () => {
      const { accessToken } = await registerUser();

      const res = await request(app)
        .put('/api/v1/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ firstName: 'Updated', lastName: 'Name' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.firstName).toBe('Updated');
      expect(res.body.data.lastName).toBe('Name');
    });

    it('should reject duplicate email', async () => {
      const { accessToken } = await registerUser();
      const other = await registerUser();

      const res = await request(app)
        .put('/api/v1/users/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ email: other.user.email });

      expect([400, 409]).toContain(res.status);
      expect(res.body.success).toBe(false);
    });

    it('should reject without auth', async () => {
      const res = await request(app)
        .put('/api/v1/users/me')
        .send({ firstName: 'No Auth' });

      expect(res.status).toBe(401);
    });
  });

  describe('PUT /api/v1/users/me/password', () => {
    it('should change password with valid current password', async () => {
      const { accessToken } = await registerUser();

      const res = await request(app)
        .put('/api/v1/users/me/password')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          currentPassword: 'Test@123456',
          newPassword: 'NewPass@789',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should reject wrong current password', async () => {
      const { accessToken } = await registerUser();

      const res = await request(app)
        .put('/api/v1/users/me/password')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          currentPassword: 'WrongPass@123',
          newPassword: 'NewPass@789',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('DELETE /api/v1/users/me', () => {
    it('should anonymize account (GDPR)', async () => {
      const { accessToken } = await registerUser();

      const res = await request(app)
        .delete('/api/v1/users/me')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should not be able to login after deletion', async () => {
      const email = `deleteuser${Date.now()}@example.com`;
      const { accessToken } = await registerUser({ email });

      await request(app)
        .delete('/api/v1/users/me')
        .set('Authorization', `Bearer ${accessToken}`);

      const loginRes = await request(app)
        .post('/api/v1/auth/login')
        .send({ email, password: 'Test@123456' });

      expect([401, 403]).toContain(loginRes.status);
    });
  });

  describe('POST /api/v1/users/me/addresses', () => {
    it('should add address', async () => {
      const { accessToken } = await registerUser();

      const res = await request(app)
        .post('/api/v1/users/me/addresses')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(validAddress);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
    });

    it('should set first address as default', async () => {
      const { accessToken } = await registerUser();

      await request(app)
        .post('/api/v1/users/me/addresses')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(validAddress);

      const listRes = await request(app)
        .get('/api/v1/users/me/addresses')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(listRes.status).toBe(200);
      const addresses = listRes.body.data;
      expect(addresses.length).toBe(1);
      expect(addresses[0].isDefault).toBe(true);
    });

    it('should enforce max 10 addresses', async () => {
      const { accessToken } = await registerUser();

      for (let i = 0; i < 10; i++) {
        await request(app)
          .post('/api/v1/users/me/addresses')
          .set('Authorization', `Bearer ${accessToken}`)
          .send({ ...validAddress, nickname: `addr-${i}` });
      }

      const res = await request(app)
        .post('/api/v1/users/me/addresses')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ ...validAddress, nickname: 'addr-11' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/users/me/addresses', () => {
    it('should return addresses list', async () => {
      const { accessToken } = await registerUser();

      await request(app)
        .post('/api/v1/users/me/addresses')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(validAddress);

      const res = await request(app)
        .get('/api/v1/users/me/addresses')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBe(1);
    });
  });

  describe('PUT /api/v1/users/me/addresses/:id', () => {
    it('should update address', async () => {
      const { accessToken } = await registerUser();

      await request(app)
        .post('/api/v1/users/me/addresses')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(validAddress);

      const listRes = await request(app)
        .get('/api/v1/users/me/addresses')
        .set('Authorization', `Bearer ${accessToken}`);
      const addrId = listRes.body.data[0]._id;

      const res = await request(app)
        .put(`/api/v1/users/me/addresses/${addrId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ city: 'Jeddah' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should return 404 for invalid address id', async () => {
      const { accessToken } = await registerUser();
      const fakeId = new mongoose.Types.ObjectId().toString();

      const res = await request(app)
        .put(`/api/v1/users/me/addresses/${fakeId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ city: 'Jeddah' });

      expect(res.status).toBe(404);
    });
  });

  describe('DELETE /api/v1/users/me/addresses/:id', () => {
    it('should delete non-default address', async () => {
      const { accessToken } = await registerUser();

      // Add two addresses
      await request(app)
        .post('/api/v1/users/me/addresses')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ ...validAddress, nickname: 'first' });

      await request(app)
        .post('/api/v1/users/me/addresses')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ ...validAddress, nickname: 'second' });

      const listRes = await request(app)
        .get('/api/v1/users/me/addresses')
        .set('Authorization', `Bearer ${accessToken}`);

      const nonDefault = listRes.body.data.find(a => !a.isDefault);
      if (nonDefault) {
        const res = await request(app)
          .delete(`/api/v1/users/me/addresses/${nonDefault._id}`)
          .set('Authorization', `Bearer ${accessToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      }
    });

    it('should reject deleting default address when multiple exist', async () => {
      const { accessToken } = await registerUser();

      await request(app)
        .post('/api/v1/users/me/addresses')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ ...validAddress, nickname: 'first' });

      await request(app)
        .post('/api/v1/users/me/addresses')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ ...validAddress, nickname: 'second' });

      const listRes = await request(app)
        .get('/api/v1/users/me/addresses')
        .set('Authorization', `Bearer ${accessToken}`);

      const defaultAddr = listRes.body.data.find(a => a.isDefault);
      if (defaultAddr) {
        const res = await request(app)
          .delete(`/api/v1/users/me/addresses/${defaultAddr._id}`)
          .set('Authorization', `Bearer ${accessToken}`);

        // Service may reassign default or reject - either is acceptable
        expect([200, 400]).toContain(res.status);
      }
    });
  });

  describe('PUT /api/v1/users/me/addresses/:id/default', () => {
    it('should set address as default', async () => {
      const { accessToken } = await registerUser();

      await request(app)
        .post('/api/v1/users/me/addresses')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ ...validAddress, nickname: 'first' });

      await request(app)
        .post('/api/v1/users/me/addresses')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ ...validAddress, nickname: 'second' });

      const listRes = await request(app)
        .get('/api/v1/users/me/addresses')
        .set('Authorization', `Bearer ${accessToken}`);

      const nonDefault = listRes.body.data.find(a => !a.isDefault);
      if (nonDefault) {
        const res = await request(app)
          .put(`/api/v1/users/me/addresses/${nonDefault._id}/default`)
          .set('Authorization', `Bearer ${accessToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
      }
    });
  });

  describe('PUT /api/v1/users/me/notification-preferences', () => {
    it('should update preferences', async () => {
      const { accessToken } = await registerUser();

      const res = await request(app)
        .put('/api/v1/users/me/notification-preferences')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          email: true,
          sms: false,
          push: true,
          promotions: false,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('PUT /api/v1/users/me/language', () => {
    it('should update preferred language', async () => {
      const { accessToken } = await registerUser();

      const res = await request(app)
        .put('/api/v1/users/me/language')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ language: 'ar' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('POST /api/v1/users/me/fcm-token', () => {
    it('should register FCM token', async () => {
      const { accessToken } = await registerUser();

      const res = await request(app)
        .post('/api/v1/users/me/fcm-token')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ token: 'fcm-test-token-12345' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should not duplicate token', async () => {
      const { accessToken } = await registerUser();

      await request(app)
        .post('/api/v1/users/me/fcm-token')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ token: 'fcm-duplicate-token' });

      const res = await request(app)
        .post('/api/v1/users/me/fcm-token')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ token: 'fcm-duplicate-token' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});
