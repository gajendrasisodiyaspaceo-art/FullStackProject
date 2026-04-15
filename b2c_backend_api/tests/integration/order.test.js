import { jest } from '@jest/globals';
import dotenv from 'dotenv';
dotenv.config();

import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import Product from '../../src/models/Product.js';
import { registerUser, createAdmin, createProduct, createCartWithItems, addAddressAndGet, placeOrder } from '../helpers/test.helpers.js';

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

describe('Order API', () => {
  let accessToken, addressId, product;

  const setupOrderPrereqs = async () => {
    const reg = await registerUser();
    accessToken = reg.accessToken;
    product = await createProduct(null, { basePrice: 100, stockQuantity: 50 });

    await request(app)
      .post('/api/v1/cart/items')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ productId: product._id.toString(), quantity: 2 });

    const addr = await addAddressAndGet(accessToken);
    const addrRes = await request(app)
      .get('/api/v1/users/me/addresses')
      .set('Authorization', `Bearer ${accessToken}`);
    addressId = addrRes.body.data[0]._id;
  };

  describe('POST /api/v1/orders', () => {
    it('should place order from cart', async () => {
      await setupOrderPrereqs();

      const res = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ shippingAddressId: addressId, paymentMethod: 'cash_on_delivery' });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.orderNumber).toBeDefined();
      expect(res.body.data.orderNumber).toMatch(/^ORD-/);
    });

    it('should clear cart after placing order', async () => {
      await setupOrderPrereqs();

      await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ shippingAddressId: addressId, paymentMethod: 'cash_on_delivery' });

      const cartRes = await request(app)
        .get('/api/v1/cart')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(cartRes.body.data.items.length).toBe(0);
    });

    it('should decrement stock', async () => {
      await setupOrderPrereqs();
      const initialStock = product.stockQuantity;

      await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ shippingAddressId: addressId, paymentMethod: 'cash_on_delivery' });

      const updatedProduct = await Product.findById(product._id);
      expect(updatedProduct.stockQuantity).toBeLessThan(initialStock);
    });

    it('should reject empty cart', async () => {
      const reg = await registerUser();
      const addr = await addAddressAndGet(reg.accessToken);
      const addrRes = await request(app)
        .get('/api/v1/users/me/addresses')
        .set('Authorization', `Bearer ${reg.accessToken}`);

      const res = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${reg.accessToken}`)
        .send({ shippingAddressId: addrRes.body.data[0]._id, paymentMethod: 'cash_on_delivery' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject invalid address', async () => {
      await setupOrderPrereqs();
      const fakeId = new mongoose.Types.ObjectId().toString();

      const res = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ shippingAddressId: fakeId, paymentMethod: 'cash_on_delivery' });

      expect([400, 404]).toContain(res.status);
      expect(res.body.success).toBe(false);
    });

    it('should reject without auth', async () => {
      const res = await request(app)
        .post('/api/v1/orders')
        .send({ shippingAddressId: 'fake', paymentMethod: 'cash_on_delivery' });

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/v1/orders', () => {
    it('should list user orders with pagination', async () => {
      await setupOrderPrereqs();
      await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ shippingAddressId: addressId, paymentMethod: 'cash_on_delivery' });

      const res = await request(app)
        .get('/api/v1/orders')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBe(1);
    });

    it('should filter by status', async () => {
      await setupOrderPrereqs();
      await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ shippingAddressId: addressId, paymentMethod: 'cash_on_delivery' });

      const res = await request(app)
        .get('/api/v1/orders?status=pending')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('GET /api/v1/orders/:orderNumber', () => {
    it('should return order detail', async () => {
      await setupOrderPrereqs();
      const orderRes = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ shippingAddressId: addressId, paymentMethod: 'cash_on_delivery' });

      const orderNumber = orderRes.body.data.orderNumber;

      const res = await request(app)
        .get(`/api/v1/orders/${orderNumber}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.orderNumber).toBe(orderNumber);
    });

    it('should reject other user\'s order', async () => {
      await setupOrderPrereqs();
      const orderRes = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ shippingAddressId: addressId, paymentMethod: 'cash_on_delivery' });

      const orderNumber = orderRes.body.data.orderNumber;

      const otherUser = await registerUser();
      const res = await request(app)
        .get(`/api/v1/orders/${orderNumber}`)
        .set('Authorization', `Bearer ${otherUser.accessToken}`);

      expect(res.status).toBe(404);
    });
  });

  describe('PUT /api/v1/orders/:orderNumber/cancel', () => {
    it('should cancel pending order', async () => {
      await setupOrderPrereqs();
      const orderRes = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ shippingAddressId: addressId, paymentMethod: 'cash_on_delivery' });

      const orderNumber = orderRes.body.data.orderNumber;

      const res = await request(app)
        .put(`/api/v1/orders/${orderNumber}/cancel`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('cancelled');
    });

    it('should reject cancelling shipped order', async () => {
      await setupOrderPrereqs();
      const orderRes = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ shippingAddressId: addressId, paymentMethod: 'cash_on_delivery' });

      const admin = await createAdmin();
      const orderId = orderRes.body.data._id;

      // Move to shipped
      for (const status of ['confirmed', 'processing', 'shipped']) {
        await request(app)
          .put(`/api/v1/admin/orders/${orderId}/status`)
          .set('Authorization', `Bearer ${admin.accessToken}`)
          .send({ status, note: `Update to ${status}` });
      }

      const orderNumber = orderRes.body.data.orderNumber;
      const res = await request(app)
        .put(`/api/v1/orders/${orderNumber}/cancel`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/orders/:orderNumber/track', () => {
    it('should return tracking info', async () => {
      await setupOrderPrereqs();
      const orderRes = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ shippingAddressId: addressId, paymentMethod: 'cash_on_delivery' });

      const orderNumber = orderRes.body.data.orderNumber;

      const res = await request(app)
        .get(`/api/v1/orders/${orderNumber}/track`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});
