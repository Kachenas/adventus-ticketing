import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../app';
import { testPrisma, cleanDatabase, seedAgents } from './setup';

let ticketId: string;

beforeAll(async () => {
  await testPrisma.$connect();
  await cleanDatabase();
  await seedAgents();
});

afterAll(async () => {
  await cleanDatabase();
  await testPrisma.$disconnect();
});

beforeEach(async () => {
  await testPrisma.comment.deleteMany();
  await testPrisma.ticket.deleteMany();

  const res = await request(app).post('/api/tickets').send({
    title: 'Comment Test Ticket',
    description: 'A ticket for comment testing',
    priority: 'MEDIUM',
    category: 'IT',
    requesterName: 'Tester',
  });
  ticketId = res.body.id;
});

describe('POST /api/tickets/:id/comments', () => {
  it('should create a comment on a ticket', async () => {
    const res = await request(app)
      .post(`/api/tickets/${ticketId}/comments`)
      .send({
        author: 'Alice',
        message: 'This is a test comment',
      });

    expect(res.status).toBe(201);
    expect(res.body.author).toBe('Alice');
    expect(res.body.message).toBe('This is a test comment');
    expect(res.body.ticketId).toBe(ticketId);
  });

  it('should return 400 for missing fields', async () => {
    const res = await request(app)
      .post(`/api/tickets/${ticketId}/comments`)
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('should return 404 for non-existent ticket', async () => {
    const res = await request(app)
      .post('/api/tickets/00000000-0000-0000-0000-000000000000/comments')
      .send({
        author: 'Alice',
        message: 'Comment on missing ticket',
      });

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('should show comments on ticket detail in chronological order', async () => {
    await request(app)
      .post(`/api/tickets/${ticketId}/comments`)
      .send({ author: 'Alice', message: 'First comment' });
    await request(app)
      .post(`/api/tickets/${ticketId}/comments`)
      .send({ author: 'Bob', message: 'Second comment' });

    const res = await request(app).get(`/api/tickets/${ticketId}`);
    expect(res.status).toBe(200);
    expect(res.body.comments).toHaveLength(2);
    expect(res.body.comments[0].message).toBe('First comment');
    expect(res.body.comments[1].message).toBe('Second comment');
  });
});
