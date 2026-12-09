const request = require('supertest');
const app = require('./app');

describe('End-to-End API Integration & Security', () => {
  it('GET /health should return 200 and environment status', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.env).toBeDefined();
  });

  it('Protected routes should block unauthenticated requests with 401 and error envelope', async () => {
    const endpoints = [
      '/api/v1/crm/customers',
      '/api/v1/crm/enquiries',
      '/api/v1/quotations',
      '/api/v1/sales-orders/orders',
      '/api/v1/inventory/products',
      '/api/v1/services',
      '/api/v1/amc-warranty/contracts',
      '/api/v1/components',
      '/api/v1/finance/invoices',
      '/api/v1/reports/tax-summary',
      '/api/v1/admin/users',
    ];

    for (const url of endpoints) {
      const res = await request(app).get(url);
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.code).toBe('AUTH_MISSING_TOKEN');
    }
  });

  it('POST /api/v1/auth/login should reject empty body with 422 validation error', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({});
    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  it('GET /uploads should require an access token', async () => {
    const res = await request(app).get('/uploads/quotations/sample.pdf');
    expect(res.status).toBe(401);
    expect(res.body.code).toBe('AUTH_MISSING_TOKEN');
  });

  it('Unknown routes should return 404 with standardized error response', async () => {
    const res = await request(app).get('/api/v1/nonexistent-endpoint');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});

