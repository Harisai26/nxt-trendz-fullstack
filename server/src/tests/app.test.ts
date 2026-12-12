import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../app';

describe('app (no database needed)', () => {
  it('health check', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
  });
  it('rejects protected routes without a cookie', async () => {
    const res = await request(app).get('/api/cart');
    expect(res.status).toBe(401);
  });
  it('validates registration input', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'A', email: 'bad', password: '1' });
    expect(res.status).toBe(400);
    expect(res.body.errors).toHaveProperty('email');
  });
  it('404s unknown routes', async () => {
    expect((await request(app).get('/api/nope')).status).toBe(404);
  });
});
