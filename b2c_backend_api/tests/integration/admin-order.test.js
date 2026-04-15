import { jest } from '@jest/globals';
import dotenv from 'dotenv';
dotenv.config();

import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import { registerUser, createAdmin, createProduct, addAddressAndGet } from '../helpers/test.helpers.js';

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

const createOrderForAdmin = async () => {
  const reg = await registerUser();
  const admin = await createAdmin();
  const product = await createProduct(null, { basePrice: 100, stockQuantity: 50 });

  await request(app)
    .post('/api/v1/cart/items')
    .set('Authorization', `Bearer ${reg.accessToken}`)
    .send({ productId: product._id.toString(), quantity: 1 });

  await addAddressAndGet(reg.accessToken);
  const addrRes = await request(app)
    .get('/api/v1/users/me/addresses')
    .set('Authorization', `Bearer ${reg.accessToken}`);

  const orderRes = await request(app)
    .post('/api/v1/orders')
    .set('Authorization', `Bearer ${reg.accessToken}`)
    .send({
      shippingAddressId: addrRes.body.data[0]._id,
      paymentMethod: 'cash_on_delivery',
    });

  return { userToken: reg.accessToken, adminToken: admin.accessToken, order: orderRes.body.data };
};

describe('Admin Order API', () => {
  describe('GET /api/v1/admin/orders', () => {
    it('should list all orders', async () => {
      const { adminToken } = await createOrderForAdmin();

      const res = await request(app)
        .get('/api/v1/admin/orders')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });

    it('should search by order number', async () => {
      const { adminToken, order } = await createOrderForAdmin();

      const res = await request(app)
        .get(`/api/v1/admin/orders?search=${order.orderNumber}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });

    it('should filter by status', async () => {
      const { adminToken } = await createOrderForAdmin();

      const res = await request(app)
        .get('/api/v1/admin/orders?status=pending')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      res.body.data.forEach(o => expect(o.status).toBe('pending'));
    });

    it('should reject non-admin', async () => {
      const user = await registerUser();

      const res = await request(app)
        .get('/api/v1/admin/orders')
        .set('Authorization', `Bearer ${user.accessToken}`);

      expect(res.status).toBe(403);
    });
  });

  describe('GET /api/v1/admin/orders/:id', () => {
    it('should return order with user info', async () => {
      const { adminToken, order } = await createOrderForAdmin();

      const res = await request(app)
        .get(`/api/v1/admin/orders/${order._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.orderNumber).toBe(order.orderNumber);
    });
  });

  describe('PUT /api/v1/admin/orders/:id/status', () => {
    it('should update status (pending -> confirmed)', async () => {
      const { adminToken, order } = await createOrderForAdmin();

      const res = await request(app)
        .put(`/api/v1/admin/orders/${order._id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'confirmed', note: 'Order confirmed by admin' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('confirmed');
    });

    it('should reject invalid transition', async () => {
      const { adminToken, order } = await createOrderForAdmin();

      const res = await request(app)
        .put(`/api/v1/admin/orders/${order._id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'delivered', note: 'Skip to delivered' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should set deliveredAt when delivered', async () => {
      const { adminToken, order } = await createOrderForAdmin();

      const statuses = ['confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered'];
      let lastRes;
      for (const status of statuses) {
        lastRes = await request(app)
          .put(`/api/v1/admin/orders/${order._id}/status`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ status, note: `Updated to ${status}` });
      }

      expect(lastRes.status).toBe(200);
      expect(lastRes.body.data.status).toBe('delivered');
      expect(lastRes.body.data.deliveredAt).toBeDefined();
    });
  });

  describe('PUT /api/v1/admin/orders/:id/tracking', () => {
    it('should add tracking info', async () => {
      const { adminToken, order } = await createOrderForAdmin();

      // Move to shipped
      await request(app)
        .put(`/api/v1/admin/orders/${order._id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'confirmed', note: 'Confirmed' });
      await request(app)
        .put(`/api/v1/admin/orders/${order._id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'processing', note: 'Processing' });
      await request(app)
        .put(`/api/v1/admin/orders/${order._id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'shipped', note: 'Shipped' });

      const res = await request(app)
        .put(`/api/v1/admin/orders/${order._id}/tracking`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          trackingNumber: 'TRK-123456',
          courierName: 'Aramex',
          courierTrackingUrl: 'https://aramex.com/track/TRK-123456',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.trackingNumber).toBe('TRK-123456');
    });

    it('should validate required fields', async () => {
      const { adminToken, order } = await createOrderForAdmin();

      const res = await request(app)
        .put(`/api/v1/admin/orders/${order._id}/tracking`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({});

      expect(res.status).toBe(400);
    });
  });
});
