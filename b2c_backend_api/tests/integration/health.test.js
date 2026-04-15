import request from 'supertest';
import app from '../../src/app.js';

describe('Health API', () => {
  describe('GET /api/v1/health', () => {
    it('should return health status', async () => {
      const res = await request(app).get('/api/v1/health');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('ok');
    });

    it('should include uptime and timestamp', async () => {
      const res = await request(app).get('/api/v1/health');

      expect(res.status).toBe(200);
      expect(res.body.data.uptime).toBeDefined();
      expect(res.body.data.timestamp).toBeDefined();
    });
  });
});
