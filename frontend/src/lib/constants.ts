import type { TicketPriority, TicketStatus } from "./types";

interface StatusMeta {
  label: string;
  /** Pill styling (background + text + ring). */
  pill: string;
  /** Solid status dot color. */
  dot: string;
}

export const STATUS_META: Record<TicketStatus, StatusMeta> = {
  OPEN: {
    label: "Open",
    pill: "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/15",
    dot: "bg-blue-500",
  },
  IN_PROGRESS: {
    label: "In progress",
    pill: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/15",
    dot: "bg-amber-500",
  },
  RESOLVED: {
    label: "Resolved",
    pill: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/15",
    dot: "bg-emerald-500",
  },
};

interface PriorityMeta {
  label: string;
  /** Small dot color — priority is shown as a subtle signal, not a loud pill. */
  dot: string;
  text: string;
}

export const PRIORITY_META: Record<TicketPriority, PriorityMeta> = {
  LOW: { label: "Low", dot: "bg-zinc-300", text: "text-zinc-500" },
  MEDIUM: { label: "Medium", dot: "bg-amber-400", text: "text-zinc-600" },
  HIGH: { label: "High", dot: "bg-rose-500", text: "text-rose-600" },
};

export const STATUS_ORDER: TicketStatus[] = ["OPEN", "IN_PROGRESS", "RESOLVED"];
export const PRIORITY_ORDER: TicketPriority[] = ["LOW", "MEDIUM", "HIGH"];

/**
 * Allowed next statuses — mirrors the backend state machine so the admin UI
 * only offers valid transitions. The backend remains the source of truth.
 */
export const ALLOWED_NEXT_STATUS: Record<TicketStatus, TicketStatus[]> = {
  OPEN: ["IN_PROGRESS", "RESOLVED"],
  IN_PROGRESS: ["OPEN", "RESOLVED"],
  RESOLVED: ["IN_PROGRESS"],
};
