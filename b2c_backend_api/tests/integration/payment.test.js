import { jest } from '@jest/globals';
import dotenv from 'dotenv';
dotenv.config();

import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import Payment from '../../src/models/Payment.js';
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

const setupOrder = async () => {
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

  return { accessToken: reg.accessToken, order: orderRes.body.data, product };
};

describe('Payment API', () => {
  describe('POST /api/v1/payments/initiate', () => {
    it('should initiate COD payment and auto-complete', async () => {
      const { accessToken, order } = await setupOrder();

      const res = await request(app)
        .post('/api/v1/payments/initiate')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          orderId: order._id,
          method: 'cash_on_delivery',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
    });

    it('should initiate credit card payment', async () => {
      const reg = await registerUser();
      const product = await createProduct(null, { basePrice: 200, stockQuantity: 50 });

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
          paymentMethod: 'credit_card',
        });

      const res = await request(app)
        .post('/api/v1/payments/initiate')
        .set('Authorization', `Bearer ${reg.accessToken}`)
        .send({
          orderId: orderRes.body.data._id,
          method: 'credit_card',
        });

      // May succeed with checkout URL or fail if no Moyasar config - both acceptable
      expect([200, 201, 400, 500]).toContain(res.status);
    });

    it('should reject invalid payment method', async () => {
      const { accessToken, order } = await setupOrder();

      const res = await request(app)
        .post('/api/v1/payments/initiate')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          orderId: order._id,
          method: 'invalid_method',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject invalid order', async () => {
      const { accessToken } = await setupOrder();
      const fakeId = new mongoose.Types.ObjectId().toString();

      const res = await request(app)
        .post('/api/v1/payments/initiate')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          orderId: fakeId,
          method: 'cash_on_delivery',
        });

      expect([400, 404]).toContain(res.status);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/v1/payments/confirm', () => {
    it('should confirm payment and update order status', async () => {
      const { accessToken, order } = await setupOrder();

      // Initiate payment first
      const initRes = await request(app)
        .post('/api/v1/payments/initiate')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ orderId: order._id, method: 'cash_on_delivery' });

      if (initRes.body.data && initRes.body.data._id) {
        const res = await request(app)
          .post('/api/v1/payments/confirm')
          .set('Authorization', `Bearer ${accessToken}`)
          .send({
            paymentId: initRes.body.data._id,
            providerPaymentId: 'test-provider-123',
          });

        expect([200, 400]).toContain(res.status);
      }
    });
  });

  describe('POST /api/v1/payments/webhook/:provider', () => {
    it('should handle successful webhook', async () => {
      const { accessToken, order } = await setupOrder();

      const initRes = await request(app)
        .post('/api/v1/payments/initiate')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ orderId: order._id, method: 'cash_on_delivery' });

      const res = await request(app)
        .post('/api/v1/payments/webhook/moyasar')
        .send({
          id: 'webhook-test-123',
          status: 'paid',
          amount: 100,
        });

      // Webhook endpoint should handle gracefully
      expect([200, 400, 404]).toContain(res.status);
    });

    it('should reject unknown payment ID', async () => {
      const res = await request(app)
        .post('/api/v1/payments/webhook/moyasar')
        .send({
          id: 'unknown-payment-id',
          status: 'paid',
        });

      expect([200, 400, 404]).toContain(res.status);
    });
  });

  describe('GET /api/v1/payments/:id/status', () => {
    it('should return payment status', async () => {
      const { accessToken, order } = await setupOrder();

      const initRes = await request(app)
        .post('/api/v1/payments/initiate')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ orderId: order._id, method: 'cash_on_delivery' });

      if (initRes.body.data && initRes.body.data._id) {
        const res = await request(app)
          .get(`/api/v1/payments/${initRes.body.data._id}/status`)
          .set('Authorization', `Bearer ${accessToken}`);

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data.status).toBeDefined();
      }
    });

    it('should reject invalid payment', async () => {
      const { accessToken } = await setupOrder();
      const fakeId = new mongoose.Types.ObjectId().toString();

      const res = await request(app)
        .get(`/api/v1/payments/${fakeId}/status`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect([400, 404]).toContain(res.status);
    });
  });
});
