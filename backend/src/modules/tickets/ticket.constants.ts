/**
 * Ticket domain constants and the status state-machine.
 * Kept free of I/O so it is trivially unit-testable.
 */

export const TICKET_STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED'] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const TICKET_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'] as const;
export type TicketPriority = (typeof TICKET_PRIORITIES)[number];

export function isTicketStatus(value: unknown): value is TicketStatus {
  return typeof value === 'string' && (TICKET_STATUSES as readonly string[]).includes(value);
}

export function isTicketPriority(value: unknown): value is TicketPriority {
  return typeof value === 'string' && (TICKET_PRIORITIES as readonly string[]).includes(value);
}

/**
 * Allowed status transitions (a small state machine):
 *
 *   OPEN        -> IN_PROGRESS | RESOLVED
 *   IN_PROGRESS -> OPEN | RESOLVED
 *   RESOLVED    -> IN_PROGRESS            (reopened tickets must go back through progress)
 *
 * A transition to the same status is intentionally NOT allowed (it is a no-op
 * and usually indicates a client bug).
 */
export const ALLOWED_STATUS_TRANSITIONS: Record<TicketStatus, readonly TicketStatus[]> = {
  OPEN: ['IN_PROGRESS', 'RESOLVED'],
  IN_PROGRESS: ['OPEN', 'RESOLVED'],
  RESOLVED: ['IN_PROGRESS'],
};

export function canTransition(from: TicketStatus, to: TicketStatus): boolean {
  if (from === to) return false;
  return ALLOWED_STATUS_TRANSITIONS[from].includes(to);
}

/** Human-friendly reference derived from the numeric id, e.g. 1 -> "TKT-0001". */
export function formatTicketReference(id: number): string {
  return `TKT-${String(id).padStart(4, '0')}`;
}
