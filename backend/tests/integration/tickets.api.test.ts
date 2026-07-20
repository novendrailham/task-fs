import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';

/**
 * API / INTEGRATION TESTS — exercise the real Express app + SQLite (test.db)
 * end-to-end via HTTP using supertest.
 */
const ADMIN_HEADERS = { 'x-admin-token': 'test-admin-token' };

async function createTicket(overrides: Record<string, unknown> = {}) {
  return prisma.ticket.create({
    data: {
      subject: 'Printer not working',
      description: 'The office printer shows error code E5 and will not print.',
      requesterName: 'Jane Doe',
      requesterEmail: 'jane@example.com',
      status: 'OPEN',
      priority: 'MEDIUM',
      ...overrides,
    },
  });
}

describe('GET /api/health', () => {
  it('returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('POST /api/tickets', () => {
  it('creates a ticket (201), defaults to OPEN and normalises the email', async () => {
    const res = await request(app)
      .post('/api/tickets')
      .send({
        subject: 'Cannot log in to my account',
        description: 'I get an error every time I try to sign in with my email.',
        requesterName: 'John Smith',
        requesterEmail: 'JOHN@Example.com',
        priority: 'HIGH',
      });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      subject: 'Cannot log in to my account',
      status: 'OPEN',
      priority: 'HIGH',
      requesterEmail: 'john@example.com',
    });
    expect(res.body.data.reference).toMatch(/^TKT-\d{4}$/);
    expect(res.body.data.responseCount).toBe(0);
  });
});

describe('GET /api/tickets', () => {
  it('lists tickets and filters by status', async () => {
    await createTicket({ status: 'OPEN' });
    await createTicket({
      status: 'RESOLVED',
      subject: 'A resolved issue about something',
      requesterEmail: 'other@example.com',
    });

    const all = await request(app).get('/api/tickets');
    expect(all.status).toBe(200);
    expect(all.body.data).toHaveLength(2);
    expect(all.body.pagination.total).toBe(2);

    const open = await request(app).get('/api/tickets').query({ status: 'OPEN' });
    expect(open.body.data).toHaveLength(1);
    expect(open.body.data[0].status).toBe('OPEN');
  });

  it('paginates results', async () => {
    for (let i = 0; i < 3; i++) {
      await createTicket({ subject: `Ticket number ${i} needs help`, requesterEmail: `u${i}@e.com` });
    }
    const page1 = await request(app).get('/api/tickets').query({ page: 1, pageSize: 2 });
    expect(page1.body.data).toHaveLength(2);
    expect(page1.body.pagination).toMatchObject({ page: 1, pageSize: 2, total: 3, totalPages: 2 });
  });
});

describe('GET /api/tickets/:id', () => {
  it('returns a ticket with its responses', async () => {
    const ticket = await createTicket();
    await prisma.response.create({
      data: { ticketId: ticket.id, message: 'Looking into it now.', authorName: 'Agent' },
    });

    const res = await request(app).get(`/api/tickets/${ticket.id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.responses).toHaveLength(1);
    expect(res.body.data.responseCount).toBe(1);
  });

  it('returns 404 for a missing ticket', async () => {
    const res = await request(app).get('/api/tickets/999999');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});

describe('PATCH /api/tickets/:id/status', () => {
  it('updates status as admin and enforces the state machine', async () => {
    const ticket = await createTicket({ status: 'OPEN' });

    const toProgress = await request(app)
      .patch(`/api/tickets/${ticket.id}/status`)
      .set(ADMIN_HEADERS)
      .send({ status: 'IN_PROGRESS' });
    expect(toProgress.status).toBe(200);
    expect(toProgress.body.data.status).toBe('IN_PROGRESS');

    const toResolved = await request(app)
      .patch(`/api/tickets/${ticket.id}/status`)
      .set(ADMIN_HEADERS)
      .send({ status: 'RESOLVED' });
    expect(toResolved.status).toBe(200);

    // RESOLVED -> OPEN is not an allowed transition -> 409 Conflict.
    const invalid = await request(app)
      .patch(`/api/tickets/${ticket.id}/status`)
      .set(ADMIN_HEADERS)
      .send({ status: 'OPEN' });
    expect(invalid.status).toBe(409);
    expect(invalid.body.error.code).toBe('CONFLICT');
  });
});

describe('POST /api/tickets/:id/responses', () => {
  it('adds a response as admin (201)', async () => {
    const ticket = await createTicket();
    const res = await request(app)
      .post(`/api/tickets/${ticket.id}/responses`)
      .set(ADMIN_HEADERS)
      .send({ message: 'We are looking into this now.', authorName: 'Agent Amy' });

    expect(res.status).toBe(201);
    expect(res.body.data.responses).toHaveLength(1);
    expect(res.body.data.responses[0]).toMatchObject({
      message: 'We are looking into this now.',
      authorName: 'Agent Amy',
      isStaff: true,
    });
  });
});
