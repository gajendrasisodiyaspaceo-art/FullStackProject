import { jest } from '@jest/globals';
import dotenv from 'dotenv';
dotenv.config();

import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import Coupon from '../../src/models/Coupon.js';
import { registerUser, createProduct, createCategory } from '../helpers/test.helpers.js';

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

describe('Cart API', () => {
  describe('GET /api/v1/cart', () => {
    it('should return empty cart for new user', async () => {
      const { accessToken } = await registerUser();

      const res = await request(app)
        .get('/api/v1/cart')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.items).toEqual([]);
    });

    it('should return cart with items', async () => {
      const { accessToken } = await registerUser();
      const product = await createProduct();

      await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ productId: product._id.toString(), quantity: 2 });

      const res = await request(app)
        .get('/api/v1/cart')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.items.length).toBe(1);
    });
  });

  describe('POST /api/v1/cart/items', () => {
    it('should add product to cart', async () => {
      const { accessToken } = await registerUser();
      const product = await createProduct();

      const res = await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ productId: product._id.toString(), quantity: 1 });

      expect([200, 201]).toContain(res.status);
      expect(res.body.success).toBe(true);
      expect(res.body.data.items.length).toBeGreaterThanOrEqual(1);
    });

    it('should increment quantity if product already in cart', async () => {
      const { accessToken } = await registerUser();
      const product = await createProduct();

      await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ productId: product._id.toString(), quantity: 1 });

      const res = await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ productId: product._id.toString(), quantity: 2 });

      expect([200, 201]).toContain(res.status);
      const item = res.body.data.items.find(
        i => i.product._id === product._id.toString() || i.product === product._id.toString()
      );
      expect(item.quantity).toBe(3);
    });

    it('should reject inactive product', async () => {
      const { accessToken } = await registerUser();
      const product = await createProduct(null, { isActive: false });

      const res = await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ productId: product._id.toString(), quantity: 1 });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject insufficient stock', async () => {
      const { accessToken } = await registerUser();
      const product = await createProduct(null, { stockQuantity: 2 });

      const res = await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ productId: product._id.toString(), quantity: 100 });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject without auth', async () => {
      const product = await createProduct();

      const res = await request(app)
        .post('/api/v1/cart/items')
        .send({ productId: product._id.toString(), quantity: 1 });

      expect(res.status).toBe(401);
    });
  });

  describe('PUT /api/v1/cart/items/:itemId', () => {
    it('should update item quantity', async () => {
      const { accessToken } = await registerUser();
      const product = await createProduct();

      const addRes = await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ productId: product._id.toString(), quantity: 1 });

      const itemId = addRes.body.data.items[0]._id;

      const res = await request(app)
        .put(`/api/v1/cart/items/${itemId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ quantity: 5 });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should reject quantity exceeding stock', async () => {
      const { accessToken } = await registerUser();
      const product = await createProduct(null, { stockQuantity: 5 });

      const addRes = await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ productId: product._id.toString(), quantity: 1 });

      const itemId = addRes.body.data.items[0]._id;

      const res = await request(app)
        .put(`/api/v1/cart/items/${itemId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ quantity: 999 });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('DELETE /api/v1/cart/items/:itemId', () => {
    it('should remove item from cart', async () => {
      const { accessToken } = await registerUser();
      const product = await createProduct();

      const addRes = await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ productId: product._id.toString(), quantity: 1 });

      const itemId = addRes.body.data.items[0]._id;

      const res = await request(app)
        .delete(`/api/v1/cart/items/${itemId}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.items.length).toBe(0);
    });
  });

  describe('DELETE /api/v1/cart', () => {
    it('should clear all cart items', async () => {
      const { accessToken } = await registerUser();
      const product = await createProduct();

      await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ productId: product._id.toString(), quantity: 1 });

      const res = await request(app)
        .delete('/api/v1/cart')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.items.length).toBe(0);
    });
  });

  describe('POST /api/v1/cart/coupon', () => {
    it('should apply valid coupon', async () => {
      const { accessToken } = await registerUser();
      const product = await createProduct();

      await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ productId: product._id.toString(), quantity: 1 });

      await Coupon.create({
        code: 'TESTCOUPON',
        type: 'percentage',
        value: 10,
        startDate: new Date(Date.now() - 86400000),
        endDate: new Date(Date.now() + 86400000),
        isActive: true,
        usageLimit: 100,
      });

      const res = await request(app)
        .post('/api/v1/cart/coupon')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ code: 'TESTCOUPON' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.discount).toBeGreaterThanOrEqual(0);
    });

    it('should reject invalid coupon', async () => {
      const { accessToken } = await registerUser();
      const product = await createProduct();

      await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ productId: product._id.toString(), quantity: 1 });

      const res = await request(app)
        .post('/api/v1/cart/coupon')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ code: 'INVALIDCODE' });

      expect([400, 404]).toContain(res.status);
      expect(res.body.success).toBe(false);
    });

    it('should reject expired coupon', async () => {
      const { accessToken } = await registerUser();
      const product = await createProduct();

      await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ productId: product._id.toString(), quantity: 1 });

      await Coupon.create({
        code: 'EXPIRED',
        type: 'percentage',
        value: 10,
        startDate: new Date('2020-01-01'),
        endDate: new Date('2020-12-31'),
        isActive: true,
      });

      const res = await request(app)
        .post('/api/v1/cart/coupon')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ code: 'EXPIRED' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('DELETE /api/v1/cart/coupon', () => {
    it('should remove applied coupon', async () => {
      const { accessToken } = await registerUser();
      const product = await createProduct();

      await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ productId: product._id.toString(), quantity: 1 });

      await Coupon.create({
        code: 'REMOVEME',
        type: 'fixed',
        value: 5,
        startDate: new Date(Date.now() - 86400000),
        endDate: new Date(Date.now() + 86400000),
        isActive: true,
      });

      await request(app)
        .post('/api/v1/cart/coupon')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ code: 'REMOVEME' });

      const res = await request(app)
        .delete('/api/v1/cart/coupon')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /api/v1/cart/summary', () => {
    it('should return cart totals', async () => {
      const { accessToken } = await registerUser();
      const product = await createProduct(null, { basePrice: 100 });

      await request(app)
        .post('/api/v1/cart/items')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ productId: product._id.toString(), quantity: 2 });

      const res = await request(app)
        .get('/api/v1/cart/summary')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.subtotal).toBeDefined();
      expect(res.body.data.total).toBeDefined();
    });
  });
});
