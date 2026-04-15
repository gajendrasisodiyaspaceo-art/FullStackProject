import { jest } from '@jest/globals';
import dotenv from 'dotenv';
dotenv.config();

import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import { registerUser, createProduct } from '../helpers/test.helpers.js';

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

describe('Wishlist API', () => {
  describe('GET /api/v1/wishlist', () => {
    it('should return empty wishlist', async () => {
      const { accessToken } = await registerUser();

      const res = await request(app)
        .get('/api/v1/wishlist')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.items).toEqual([]);
    });

    it('should return wishlist with items', async () => {
      const { accessToken } = await registerUser();
      const product = await createProduct();

      await request(app)
        .post(`/api/v1/wishlist/${product._id}`)
        .set('Authorization', `Bearer ${accessToken}`);

      const res = await request(app)
        .get('/api/v1/wishlist')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.items.length).toBe(1);
    });
  });

  describe('POST /api/v1/wishlist/:productId', () => {
    it('should add product to wishlist', async () => {
      const { accessToken } = await registerUser();
      const product = await createProduct();

      const res = await request(app)
        .post(`/api/v1/wishlist/${product._id}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect([200, 201]).toContain(res.status);
      expect(res.body.success).toBe(true);
    });

    it('should reject duplicate', async () => {
      const { accessToken } = await registerUser();
      const product = await createProduct();

      await request(app)
        .post(`/api/v1/wishlist/${product._id}`)
        .set('Authorization', `Bearer ${accessToken}`);

      const res = await request(app)
        .post(`/api/v1/wishlist/${product._id}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    it('should reject without auth', async () => {
      const product = await createProduct();

      const res = await request(app)
        .post(`/api/v1/wishlist/${product._id}`);

      expect(res.status).toBe(401);
    });
  });

  describe('DELETE /api/v1/wishlist/:productId', () => {
    it('should remove from wishlist', async () => {
      const { accessToken } = await registerUser();
      const product = await createProduct();

      await request(app)
        .post(`/api/v1/wishlist/${product._id}`)
        .set('Authorization', `Bearer ${accessToken}`);

      const res = await request(app)
        .delete(`/api/v1/wishlist/${product._id}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should reject if not in wishlist', async () => {
      const { accessToken } = await registerUser();
      const product = await createProduct();

      const res = await request(app)
        .delete(`/api/v1/wishlist/${product._id}`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/v1/wishlist/:productId/move-to-cart', () => {
    it('should move item to cart and remove from wishlist', async () => {
      const { accessToken } = await registerUser();
      const product = await createProduct();

      await request(app)
        .post(`/api/v1/wishlist/${product._id}`)
        .set('Authorization', `Bearer ${accessToken}`);

      const res = await request(app)
        .post(`/api/v1/wishlist/${product._id}/move-to-cart`)
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      // Verify removed from wishlist
      const wishlistRes = await request(app)
        .get('/api/v1/wishlist')
        .set('Authorization', `Bearer ${accessToken}`);
      expect(wishlistRes.body.data.items.length).toBe(0);

      // Verify added to cart
      const cartRes = await request(app)
        .get('/api/v1/cart')
        .set('Authorization', `Bearer ${accessToken}`);
      expect(cartRes.body.data.items.length).toBe(1);
    });
  });
});
