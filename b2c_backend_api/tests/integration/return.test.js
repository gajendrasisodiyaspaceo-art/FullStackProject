import { jest } from '@jest/globals';
import dotenv from 'dotenv';
dotenv.config();

import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import Order from '../../src/models/Order.js';
import { registerUser, createAdmin, createProduct, addAddressAndGet, createDeliveredOrder } from '../helpers/test.helpers.js';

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

describe('Return API', () => {
  const setupDeliveredOrder = async () => {
    const reg = await registerUser();
    const admin = await createAdmin();
    const { order, product } = await createDeliveredOrder(reg.accessToken, admin.accessToken);
    return { accessToken: reg.accessToken, adminToken: admin.accessToken, order, product };
  };

  describe('POST /api/v1/returns', () => {
    it('should create return for delivered order', async () => {
      const { accessToken, order } = await setupDeliveredOrder();

      const res = await request(app)
        .post('/api/v1/returns')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          orderId: order._id.toString(),
          items: [{
            orderItemId: order.items[0]._id.toString(),
            quantity: 1,
            reason: 'defective',
            notes: 'Product arrived damaged',
          }],
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.returnNumber).toBeDefined();
      expect(res.body.data.returnNumber).toMatch(/^RET-/);
    });

    it('should reject return for non-delivered order', async () => {
      const reg = await registerUser();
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

      const res = await request(app)
        .post('/api/v1/returns')
        .set('Authorization', `Bearer ${reg.accessToken}`)
        .send({
          orderId: orderRes.body.data._id,
          items: [{
            orderItemId: orderRes.body.data.items[0]._id,
            quantity: 1,
            reason: 'defective',
          }],
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject return after 14-day window', async () => {
      const { accessToken, order } = await setupDeliveredOrder();

      // Manually set deliveredAt to 15 days ago
      await Order.findByIdAndUpdate(order._id, {
        deliveredAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      });

      const res = await request(app)
        .post('/api/v1/returns')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          orderId: order._id.toString(),
          items: [{
            orderItemId: order.items[0]._id.toString(),
            quantity: 1,
            reason: 'changed_mind',
          }],
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject without auth', async () => {
      const res = await request(app)
        .post('/api/v1/returns')
        .send({
          orderId: new mongoose.Types.ObjectId().toString(),
          items: [{ orderItemId: new mongoose.Types.ObjectId().toString(), quantity: 1, reason: 'defective' }],
        });

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/v1/returns', () => {
    it('should list user returns with pagination', async () => {
      const { accessToken, order } = await setupDeliveredOrder();

      await request(app)
        .post('/api/v1/returns')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          orderId: order._id.toString(),
          items: [{ orderItemId: order.items[0]._id.toString(), quantity: 1, reason: 'defective' }],
        });

      const res = await request(app)
        .get('/api/v1/returns')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBe(1);
    });

    it('should filter by status', async () => {
      const { accessToken, order } = await setupDeliveredOrder();

      await request(app)
        .post('/api/v1/returns')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          orderId: order._id.toString(),
          items: [{ orderItemId: order.items[0]._id.toString(), quantity: 1, reason: 'defective' }],
        });

      const res = await request(app)
        .get('/api/v1/returns?status=requested')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('GET /api/v1/returns/:returnNumber', () => {
    it('should return detail', async () => {
      const { accessToken, order } = await setupDeliveredOrder();

      const createRes = await request(app)
        .post('/api/v1/returns')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          orderId: order._id.toString(),
          items: [{ orderItemId: order.items[0]._id.toString(), quantity: 1, reason: 'defective' }],
        });

      const returnNumber = createRes.body.data.returnNumber;

      const res = await request(app)
        .get(`/api/v1/returns/${returnNumber}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.returnNumber).toBe(returnNumber);
    });

    it('should reject other user\'s return', async () => {
      const { accessToken, order } = await setupDeliveredOrder();

      const createRes = await request(app)
        .post('/api/v1/returns')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          orderId: order._id.toString(),
          items: [{ orderItemId: order.items[0]._id.toString(), quantity: 1, reason: 'defective' }],
        });

      const returnNumber = createRes.body.data.returnNumber;
      const other = await registerUser();

      const res = await request(app)
        .get(`/api/v1/returns/${returnNumber}`)
        .set('Authorization', `Bearer ${other.accessToken}`);

      expect(res.status).toBe(404);
    });
  });

  describe('Admin: GET /api/v1/admin/returns', () => {
    it('should list all returns (admin)', async () => {
      const { accessToken, adminToken, order } = await setupDeliveredOrder();

      await request(app)
        .post('/api/v1/returns')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          orderId: order._id.toString(),
          items: [{ orderItemId: order.items[0]._id.toString(), quantity: 1, reason: 'defective' }],
        });

      const res = await request(app)
        .get('/api/v1/admin/returns')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });

    it('should reject non-admin', async () => {
      const reg = await registerUser();

      const res = await request(app)
        .get('/api/v1/admin/returns')
        .set('Authorization', `Bearer ${reg.accessToken}`);

      expect(res.status).toBe(403);
    });
  });

  describe('Admin: PUT /api/v1/admin/returns/:id/status', () => {
    it('should update status (approved)', async () => {
      const { accessToken, adminToken, order } = await setupDeliveredOrder();

      const createRes = await request(app)
        .post('/api/v1/returns')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          orderId: order._id.toString(),
          items: [{ orderItemId: order.items[0]._id.toString(), quantity: 1, reason: 'defective' }],
        });

      const returnId = createRes.body.data._id;

      const res = await request(app)
        .put(`/api/v1/admin/returns/${returnId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'approved', note: 'Approved by admin' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('approved');
    });

    it('should reject invalid transition', async () => {
      const { accessToken, adminToken, order } = await setupDeliveredOrder();

      const createRes = await request(app)
        .post('/api/v1/returns')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          orderId: order._id.toString(),
          items: [{ orderItemId: order.items[0]._id.toString(), quantity: 1, reason: 'defective' }],
        });

      const returnId = createRes.body.data._id;

      // Try to jump directly to completed (invalid)
      const res = await request(app)
        .put(`/api/v1/admin/returns/${returnId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'completed', note: 'Skip steps' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });
});
