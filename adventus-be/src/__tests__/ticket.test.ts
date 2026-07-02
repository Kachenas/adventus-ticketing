import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../app';
import { testPrisma, cleanDatabase, seedAgents } from './setup';

let agents: { id: string; name: string }[];

beforeAll(async () => {
  await testPrisma.$connect();
  await cleanDatabase();
  agents = await seedAgents();
});

afterAll(async () => {
  await cleanDatabase();
  await testPrisma.$disconnect();
});

beforeEach(async () => {
  await testPrisma.comment.deleteMany();
  await testPrisma.ticket.deleteMany();
});

describe('POST /api/tickets', () => {
  it('should create a ticket with status OPEN', async () => {
    const res = await request(app)
      .post('/api/tickets')
      .send({
        title: 'Test Ticket',
        description: 'A test description',
        priority: 'HIGH',
        category: 'IT',
        requesterName: 'John Doe',
      });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Test Ticket');
    expect(res.body.status).toBe('OPEN');
    expect(res.body.id).toBeDefined();
  });

  it('should return 400 for missing required fields', async () => {
    const res = await request(app).post('/api/tickets').send({});

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('should return 400 for title exceeding 150 characters', async () => {
    const res = await request(app)
      .post('/api/tickets')
      .send({
        title: 'x'.repeat(151),
        description: 'A test description',
        priority: 'LOW',
        category: 'HR',
        requesterName: 'John',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('should return 400 for invalid priority', async () => {
    const res = await request(app)
      .post('/api/tickets')
      .send({
        title: 'Test',
        description: 'Desc',
        priority: 'URGENT',
        category: 'IT',
        requesterName: 'John',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

describe('GET /api/tickets', () => {
  it('should return tickets ordered by newest first', async () => {
    await request(app).post('/api/tickets').send({
      title: 'First',
      description: 'Desc',
      priority: 'LOW',
      category: 'IT',
      requesterName: 'John',
    });
    await request(app).post('/api/tickets').send({
      title: 'Second',
      description: 'Desc',
      priority: 'HIGH',
      category: 'HR',
      requesterName: 'Jane',
    });

    const res = await request(app).get('/api/tickets');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0].title).toBe('Second');
  });

  it('should filter by status', async () => {
    await request(app).post('/api/tickets').send({
      title: 'Open Ticket',
      description: 'Desc',
      priority: 'LOW',
      category: 'IT',
      requesterName: 'John',
    });

    const res = await request(app).get('/api/tickets?status=OPEN');
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body.every((t: any) => t.status === 'OPEN')).toBe(true);
  });

  it('should filter by priority', async () => {
    await request(app).post('/api/tickets').send({
      title: 'Critical Ticket',
      description: 'Desc',
      priority: 'CRITICAL',
      category: 'IT',
      requesterName: 'John',
    });

    const res = await request(app).get('/api/tickets?priority=CRITICAL');
    expect(res.status).toBe(200);
    expect(res.body.every((t: any) => t.priority === 'CRITICAL')).toBe(true);
  });
});

describe('GET /api/tickets/:id', () => {
  it('should return ticket with comments and agent', async () => {
    const created = await request(app).post('/api/tickets').send({
      title: 'Detail Ticket',
      description: 'Desc',
      priority: 'MEDIUM',
      category: 'FACILITIES',
      requesterName: 'John',
    });

    const res = await request(app).get(`/api/tickets/${created.body.id}`);
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Detail Ticket');
    expect(res.body.comments).toBeDefined();
    expect(Array.isArray(res.body.comments)).toBe(true);
  });

  it('should return 404 for non-existent ticket', async () => {
    const res = await request(app).get('/api/tickets/00000000-0000-0000-0000-000000000000');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});

describe('PATCH /api/tickets/:id/status', () => {
  it('should update ticket status', async () => {
    const created = await request(app).post('/api/tickets').send({
      title: 'Status Ticket',
      description: 'Desc',
      priority: 'LOW',
      category: 'IT',
      requesterName: 'John',
    });

    const res = await request(app)
      .patch(`/api/tickets/${created.body.id}/status`)
      .send({ status: 'IN_PROGRESS' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('IN_PROGRESS');
  });
});

describe('PATCH /api/tickets/:id/assign', () => {
  it('should assign an agent to a ticket', async () => {
    const created = await request(app).post('/api/tickets').send({
      title: 'Assign Ticket',
      description: 'Desc',
      priority: 'HIGH',
      category: 'IT',
      requesterName: 'John',
    });

    const res = await request(app)
      .patch(`/api/tickets/${created.body.id}/assign`)
      .send({ agentId: agents[0].id });

    expect(res.status).toBe(200);
    expect(res.body.assignedAgentId).toBe(agents[0].id);
    expect(res.body.assignedAgent.name).toBe(agents[0].name);
  });

  it('should unassign agent with null', async () => {
    const created = await request(app).post('/api/tickets').send({
      title: 'Unassign Ticket',
      description: 'Desc',
      priority: 'LOW',
      category: 'HR',
      requesterName: 'John',
    });

    await request(app)
      .patch(`/api/tickets/${created.body.id}/assign`)
      .send({ agentId: agents[0].id });

    const res = await request(app)
      .patch(`/api/tickets/${created.body.id}/assign`)
      .send({ agentId: null });

    expect(res.status).toBe(200);
    expect(res.body.assignedAgentId).toBeNull();
  });
});
