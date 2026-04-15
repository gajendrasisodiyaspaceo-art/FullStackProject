import { jest } from '@jest/globals';
import dotenv from 'dotenv';
dotenv.config();

import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app.js';
import AuditLog from '../../src/models/AuditLog.js';
import { registerUser, createAdmin } from '../helpers/test.helpers.js';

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

const seedAuditLogs = async (adminUserId) => {
  const logs = [
    { user: adminUserId, action: 'create', resource: 'product', resourceId: new mongoose.Types.ObjectId() },
    { user: adminUserId, action: 'update', resource: 'product', resourceId: new mongoose.Types.ObjectId() },
    { user: adminUserId, action: 'delete', resource: 'order', resourceId: new mongoose.Types.ObjectId() },
    { user: new mongoose.Types.ObjectId(), action: 'update', resource: 'user', resourceId: new mongoose.Types.ObjectId() },
  ];
  await AuditLog.insertMany(logs);
};

describe('Admin Audit Log API', () => {
  describe('GET /api/v1/admin/audit-logs', () => {
    it('should list audit logs with pagination', async () => {
      const admin = await createAdmin();
      await seedAuditLogs(admin.user._id);

      const res = await request(app)
        .get('/api/v1/admin/audit-logs')
        .set('Authorization', `Bearer ${admin.accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });

    it('should filter by userId', async () => {
      const admin = await createAdmin();
      await seedAuditLogs(admin.user._id);

      const res = await request(app)
        .get(`/api/v1/admin/audit-logs?userId=${admin.user._id}`)
        .set('Authorization', `Bearer ${admin.accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(3);
    });

    it('should filter by action', async () => {
      const admin = await createAdmin();
      await seedAuditLogs(admin.user._id);

      const res = await request(app)
        .get('/api/v1/admin/audit-logs?action=create')
        .set('Authorization', `Bearer ${admin.accessToken}`);

      expect(res.status).toBe(200);
      res.body.data.forEach(log => expect(log.action).toBe('create'));
    });

    it('should filter by resource', async () => {
      const admin = await createAdmin();
      await seedAuditLogs(admin.user._id);

      const res = await request(app)
        .get('/api/v1/admin/audit-logs?resource=product')
        .set('Authorization', `Bearer ${admin.accessToken}`);

      expect(res.status).toBe(200);
      res.body.data.forEach(log => expect(log.resource).toBe('product'));
    });

    it('should filter by date range', async () => {
      const admin = await createAdmin();
      await seedAuditLogs(admin.user._id);

      const startDate = new Date(Date.now() - 86400000).toISOString();
      const endDate = new Date(Date.now() + 86400000).toISOString();

      const res = await request(app)
        .get(`/api/v1/admin/audit-logs?startDate=${startDate}&endDate=${endDate}`)
        .set('Authorization', `Bearer ${admin.accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });

    it('should reject non-admin', async () => {
      const user = await registerUser();

      const res = await request(app)
        .get('/api/v1/admin/audit-logs')
        .set('Authorization', `Bearer ${user.accessToken}`);

      expect(res.status).toBe(403);
    });
  });
});
