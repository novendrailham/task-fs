import type { TicketPriority, TicketStatus } from './types';

interface StatusMeta {
  label: string;
  badge: string;
  dot: string;
}

export const STATUS_META: Record<TicketStatus, StatusMeta> = {
  OPEN: {
    label: 'Open',
    badge: 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20',
    dot: 'bg-blue-500',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    badge: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
    dot: 'bg-amber-500',
  },
  RESOLVED: {
    label: 'Resolved',
    badge: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
    dot: 'bg-emerald-500',
  },
};

interface PriorityMeta {
  label: string;
  badge: string;
}

export const PRIORITY_META: Record<TicketPriority, PriorityMeta> = {
  LOW: { label: 'Low', badge: 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-500/20' },
  MEDIUM: { label: 'Medium', badge: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/20' },
  HIGH: { label: 'High', badge: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20' },
};

export const STATUS_ORDER: TicketStatus[] = ['OPEN', 'IN_PROGRESS', 'RESOLVED'];
export const PRIORITY_ORDER: TicketPriority[] = ['LOW', 'MEDIUM', 'HIGH'];

/**
 * Allowed next statuses — mirrors the backend state machine so the admin UI
 * only offers valid transitions. The backend remains the source of truth.
 */
export const ALLOWED_NEXT_STATUS: Record<TicketStatus, TicketStatus[]> = {
  OPEN: ['IN_PROGRESS', 'RESOLVED'],
  IN_PROGRESS: ['OPEN', 'RESOLVED'],
  RESOLVED: ['IN_PROGRESS'],
};
