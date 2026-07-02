import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../app';
import { testPrisma, cleanDatabase, seedAgents } from './setup';

beforeAll(async () => {
  await testPrisma.$connect();
  await cleanDatabase();
  await seedAgents();
});

afterAll(async () => {
  await cleanDatabase();
  await testPrisma.$disconnect();
});

describe('GET /api/agents', () => {
  it('should return all 4 seeded agents', async () => {
    const res = await request(app).get('/api/agents');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(4);

    const names = res.body.map((a: any) => a.name);
    expect(names).toContain('Alice');
    expect(names).toContain('Bob');
    expect(names).toContain('Charlie');
    expect(names).toContain('Diana');
  });

  it('should return agents ordered by name', async () => {
    const res = await request(app).get('/api/agents');

    expect(res.status).toBe(200);
    const names = res.body.map((a: any) => a.name);
    expect(names).toEqual([...names].sort());
  });
});
