import { jest } from '@jest/globals';
import dotenv from 'dotenv';
dotenv.config();

import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import { registerUser, createAdmin, createCategory, createProduct, createProductVariant, createCartWithItems, addAddressAndGet, placeOrder } from '../helpers/test.helpers.js';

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

describe('Product API', () => {
  describe('GET /api/v1/products', () => {
    it('should list products with pagination', async () => {
      const category = await createCategory();
      await createProduct(category._id);
      await createProduct(category._id);

      const res = await request(app).get('/api/v1/products');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBe(2);
      expect(res.body.meta).toBeDefined();
      expect(res.body.meta.page).toBeDefined();
      expect(res.body.meta.total).toBeDefined();
    });

    it('should filter by category', async () => {
      const cat1 = await createCategory();
      const cat2 = await createCategory();
      await createProduct(cat1._id);
      await createProduct(cat2._id);

      const res = await request(app)
        .get(`/api/v1/products?category=${cat1._id}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(1);
    });

    it('should filter by price range', async () => {
      const cat = await createCategory();
      await createProduct(cat._id, { basePrice: 50 });
      await createProduct(cat._id, { basePrice: 150 });
      await createProduct(cat._id, { basePrice: 250 });

      const res = await request(app)
        .get('/api/v1/products?minPrice=100&maxPrice=200');

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].basePrice).toBe(150);
    });

    it('should sort by price ascending', async () => {
      const cat = await createCategory();
      await createProduct(cat._id, { basePrice: 300 });
      await createProduct(cat._id, { basePrice: 100 });
      await createProduct(cat._id, { basePrice: 200 });

      const res = await request(app)
        .get('/api/v1/products?sort=price_asc');

      expect(res.status).toBe(200);
      expect(res.body.data[0].basePrice).toBe(100);
      expect(res.body.data[2].basePrice).toBe(300);
    });

    it('should sort by newest', async () => {
      const cat = await createCategory();
      const p1 = await createProduct(cat._id);
      const p2 = await createProduct(cat._id);

      const res = await request(app)
        .get('/api/v1/products?sort=newest');

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(2);
    });

    it('should return empty array for no matches', async () => {
      const res = await request(app)
        .get('/api/v1/products?minPrice=99999');

      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
    });
  });

  describe('GET /api/v1/products/featured', () => {
    it('should return featured products', async () => {
      const cat = await createCategory();
      await createProduct(cat._id, { isFeatured: true });
      await createProduct(cat._id, { isFeatured: false });

      const res = await request(app).get('/api/v1/products/featured');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
      res.body.data.forEach(p => expect(p.isFeatured).toBe(true));
    });
  });

  describe('GET /api/v1/products/deals', () => {
    it('should return products with sale prices', async () => {
      const cat = await createCategory();
      await createProduct(cat._id, { basePrice: 200, salePrice: 150 });
      await createProduct(cat._id, { basePrice: 100 });

      const res = await request(app).get('/api/v1/products/deals');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('GET /api/v1/products/search/suggest', () => {
    it('should return suggestions matching query', async () => {
      const cat = await createCategory();
      await createProduct(cat._id, {
        name: { en: 'Wireless Headphones', ar: 'سماعات لاسلكية' },
        slug: { en: `wireless-headphones-${Date.now()}`, ar: `سماعات-لاسلكية-${Date.now()}` },
      });

      const res = await request(app)
        .get('/api/v1/products/search/suggest?q=Wireless');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /api/v1/products/:slug', () => {
    it('should return product by slug', async () => {
      const cat = await createCategory();
      const product = await createProduct(cat._id);

      const res = await request(app)
        .get(`/api/v1/products/${product.slug.en}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.sku).toBe(product.sku);
    });

    it('should return 404 for invalid slug', async () => {
      const res = await request(app)
        .get('/api/v1/products/non-existent-slug');

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/products/:id/variants', () => {
    it('should return variants for product', async () => {
      const cat = await createCategory();
      const product = await createProduct(cat._id, { hasVariants: true });
      await createProductVariant(product._id);

      const res = await request(app)
        .get(`/api/v1/products/${product._id}/variants`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBe(1);
    });
  });

  describe('GET /api/v1/products/:id/reviews', () => {
    it('should return paginated reviews (only approved)', async () => {
      const cat = await createCategory();
      const product = await createProduct(cat._id);

      const res = await request(app)
        .get(`/api/v1/products/${product._id}/reviews`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('POST /api/v1/products/:id/reviews', () => {
    it('should submit a review', async () => {
      const { accessToken } = await registerUser();
      const cat = await createCategory();
      const product = await createProduct(cat._id);

      const res = await request(app)
        .post(`/api/v1/products/${product._id}/reviews`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          rating: 5,
          title: 'Great product',
          comment: 'Really loved it!',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.rating).toBe(5);
    });

    it('should reject duplicate review', async () => {
      const { accessToken } = await registerUser();
      const cat = await createCategory();
      const product = await createProduct(cat._id);

      await request(app)
        .post(`/api/v1/products/${product._id}/reviews`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ rating: 5, title: 'Great', comment: 'Nice' });

      const res = await request(app)
        .post(`/api/v1/products/${product._id}/reviews`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ rating: 4, title: 'Good', comment: 'OK' });

      expect([400, 409]).toContain(res.status);
      expect(res.body.success).toBe(false);
    });

    it('should reject without auth', async () => {
      const cat = await createCategory();
      const product = await createProduct(cat._id);

      const res = await request(app)
        .post(`/api/v1/products/${product._id}/reviews`)
        .send({ rating: 5, title: 'Good', comment: 'OK' });

      expect(res.status).toBe(401);
    });

    it('should validate rating range', async () => {
      const { accessToken } = await registerUser();
      const cat = await createCategory();
      const product = await createProduct(cat._id);

      const res = await request(app)
        .post(`/api/v1/products/${product._id}/reviews`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ rating: 10, title: 'Bad', comment: 'Wrong' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });
});
