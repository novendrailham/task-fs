import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';

/**
 * VALIDATION + AUTHORIZATION TESTS.
 */
const ADMIN_HEADERS = { 'x-admin-token': 'test-admin-token' };

async function createTicket() {
  return prisma.ticket.create({
    data: {
      subject: 'A valid seeded subject',
      description: 'A valid seeded description for tests.',
      requesterName: 'Ann Tester',
      requesterEmail: 'ann@example.com',
    },
  });
}

describe('input validation', () => {
  it('rejects a ticket with a too-short subject and an invalid email (400)', async () => {
    const res = await request(app).post('/api/tickets').send({
      subject: 'Hi',
      description: 'too short',
      requesterName: 'A',
      requesterEmail: 'not-an-email',
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    const paths = res.body.error.details.map((d: { path: string }) => d.path);
    expect(paths).toContain('subject');
    expect(paths).toContain('description');
    expect(paths).toContain('requesterName');
    expect(paths).toContain('requesterEmail');
  });

  it('rejects an unknown status value on update (400)', async () => {
    const ticket = await createTicket();
    const res = await request(app)
      .patch(`/api/tickets/${ticket.id}/status`)
      .set(ADMIN_HEADERS)
      .send({ status: 'DONE' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects an empty response message (400)', async () => {
    const ticket = await createTicket();
    const res = await request(app)
      .post(`/api/tickets/${ticket.id}/responses`)
      .set(ADMIN_HEADERS)
      .send({ message: '' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('authorization', () => {
  it('blocks admin actions when no token is provided (401)', async () => {
    const ticket = await createTicket();
    const res = await request(app)
      .patch(`/api/tickets/${ticket.id}/status`)
      .send({ status: 'IN_PROGRESS' });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('blocks admin actions when the token is wrong (403)', async () => {
    const ticket = await createTicket();
    const res = await request(app)
      .patch(`/api/tickets/${ticket.id}/status`)
      .set({ 'x-admin-token': 'definitely-wrong' })
      .send({ status: 'IN_PROGRESS' });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('allows admin actions with the correct token (200)', async () => {
    const ticket = await createTicket();
    const res = await request(app)
      .patch(`/api/tickets/${ticket.id}/status`)
      .set(ADMIN_HEADERS)
      .send({ status: 'IN_PROGRESS' });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('IN_PROGRESS');
  });
});
