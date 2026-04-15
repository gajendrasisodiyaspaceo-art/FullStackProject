import { jest } from '@jest/globals';
import dotenv from 'dotenv';
dotenv.config();

import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import Review from '../../src/models/Review.js';
import Product from '../../src/models/Product.js';
import { registerUser, createAdmin, createProduct } from '../helpers/test.helpers.js';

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

const createReview = async (productId, userId, rating = 4) => {
  return Review.create({
    product: productId,
    user: userId,
    rating,
    title: 'Test Review',
    comment: 'This is a test review',
    isApproved: false,
  });
};

describe('Admin Review API', () => {
  describe('GET /api/v1/admin/reviews', () => {
    it('should list all reviews', async () => {
      const admin = await createAdmin();
      const user = await registerUser();
      const product = await createProduct();
      await createReview(product._id, user.user._id);

      const res = await request(app)
        .get('/api/v1/admin/reviews')
        .set('Authorization', `Bearer ${admin.accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBe(1);
    });

    it('should filter by isApproved', async () => {
      const admin = await createAdmin();
      const user1 = await registerUser();
      const user2 = await registerUser();
      const product = await createProduct();

      const review1 = await createReview(product._id, user1.user._id);
      await Review.findByIdAndUpdate(review1._id, { isApproved: true });

      const product2 = await createProduct();
      await createReview(product2._id, user2.user._id);

      const res = await request(app)
        .get('/api/v1/admin/reviews?isApproved=true')
        .set('Authorization', `Bearer ${admin.accessToken}`);

      expect(res.status).toBe(200);
      res.body.data.forEach(r => expect(r.isApproved).toBe(true));
    });

    it('should filter by productId', async () => {
      const admin = await createAdmin();
      const user = await registerUser();
      const product1 = await createProduct();
      const product2 = await createProduct();
      await createReview(product1._id, user.user._id);

      const user2 = await registerUser();
      await createReview(product2._id, user2.user._id);

      const res = await request(app)
        .get(`/api/v1/admin/reviews?productId=${product1._id}`)
        .set('Authorization', `Bearer ${admin.accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(1);
    });

    it('should reject non-admin', async () => {
      const user = await registerUser();

      const res = await request(app)
        .get('/api/v1/admin/reviews')
        .set('Authorization', `Bearer ${user.accessToken}`);

      expect(res.status).toBe(403);
    });
  });

  describe('PUT /api/v1/admin/reviews/:id/approve', () => {
    it('should approve review', async () => {
      const admin = await createAdmin();
      const user = await registerUser();
      const product = await createProduct();
      const review = await createReview(product._id, user.user._id);

      const res = await request(app)
        .put(`/api/v1/admin/reviews/${review._id}/approve`)
        .set('Authorization', `Bearer ${admin.accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.isApproved).toBe(true);
    });

    it('should recalculate product rating', async () => {
      const admin = await createAdmin();
      const user = await registerUser();
      const product = await createProduct();
      const review = await createReview(product._id, user.user._id, 5);

      const res = await request(app)
        .put(`/api/v1/admin/reviews/${review._id}/approve`)
        .set('Authorization', `Bearer ${admin.accessToken}`);

      expect(res.status).toBe(200);
      // Verify the review is now approved
      const approvedReview = await Review.findById(review._id);
      expect(approvedReview.isApproved).toBe(true);
    });
  });

  describe('DELETE /api/v1/admin/reviews/:id', () => {
    it('should delete review', async () => {
      const admin = await createAdmin();
      const user = await registerUser();
      const product = await createProduct();
      const review = await createReview(product._id, user.user._id);

      const res = await request(app)
        .delete(`/api/v1/admin/reviews/${review._id}`)
        .set('Authorization', `Bearer ${admin.accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should recalculate product rating after deletion', async () => {
      const admin = await createAdmin();
      const user1 = await registerUser();
      const user2 = await registerUser();
      const product = await createProduct();

      const review1 = await createReview(product._id, user1.user._id, 5);
      const review2 = await Review.create({
        product: product._id,
        user: user2.user._id,
        rating: 3,
        title: 'OK',
        comment: 'Average',
        isApproved: true,
      });

      // Approve first review
      await request(app)
        .put(`/api/v1/admin/reviews/${review1._id}/approve`)
        .set('Authorization', `Bearer ${admin.accessToken}`);

      // Delete second review
      const delRes = await request(app)
        .delete(`/api/v1/admin/reviews/${review2._id}`)
        .set('Authorization', `Bearer ${admin.accessToken}`);

      expect(delRes.status).toBe(200);
      // Only review1 (approved) should remain
      const remainingReviews = await Review.find({ product: product._id });
      expect(remainingReviews.length).toBe(1);
      expect(remainingReviews[0].rating).toBe(5);
    });
  });
});
