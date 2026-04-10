const request = require('supertest');
const app = require('../src/app');

describe('Core API', () => {
  describe('GET /api/health', () => {
    it('returns 200 with status OK', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.status).toBe('OK');
      expect(res.body.timestamp).toBeDefined();
    });
  });

  describe('Unknown routes', () => {
    it('returns 404 for undefined routes', async () => {
      const res = await request(app).get('/api/unknown-route');
      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });
});
