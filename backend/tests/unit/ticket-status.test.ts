import { describe, expect, it } from 'vitest';
import {
  canTransition,
  formatTicketReference,
  isTicketPriority,
  isTicketStatus,
} from '../../src/modules/tickets/ticket.constants';

/**
 * UNIT TEST — pure domain logic (no I/O).
 * Exercises the ticket status state machine and helpers.
 */
describe('ticket status state machine', () => {
  it('allows valid forward transitions', () => {
    expect(canTransition('OPEN', 'IN_PROGRESS')).toBe(true);
    expect(canTransition('OPEN', 'RESOLVED')).toBe(true);
    expect(canTransition('IN_PROGRESS', 'RESOLVED')).toBe(true);
  });

  it('allows reopening a ticket', () => {
    expect(canTransition('IN_PROGRESS', 'OPEN')).toBe(true);
    expect(canTransition('RESOLVED', 'IN_PROGRESS')).toBe(true);
  });

  it('rejects no-op transitions to the same status', () => {
    expect(canTransition('OPEN', 'OPEN')).toBe(false);
    expect(canTransition('IN_PROGRESS', 'IN_PROGRESS')).toBe(false);
    expect(canTransition('RESOLVED', 'RESOLVED')).toBe(false);
  });

  it('rejects skipping straight from RESOLVED back to OPEN', () => {
    expect(canTransition('RESOLVED', 'OPEN')).toBe(false);
  });
});

describe('ticket validators & helpers', () => {
  it('recognises valid and invalid statuses', () => {
    expect(isTicketStatus('OPEN')).toBe(true);
    expect(isTicketStatus('DONE')).toBe(false);
    expect(isTicketStatus(123)).toBe(false);
    expect(isTicketStatus(undefined)).toBe(false);
  });

  it('recognises valid and invalid priorities', () => {
    expect(isTicketPriority('HIGH')).toBe(true);
    expect(isTicketPriority('URGENT')).toBe(false);
  });

  it('formats a human-friendly, zero-padded reference from an id', () => {
    expect(formatTicketReference(1)).toBe('TKT-0001');
    expect(formatTicketReference(42)).toBe('TKT-0042');
    expect(formatTicketReference(4321)).toBe('TKT-4321');
  });
});
