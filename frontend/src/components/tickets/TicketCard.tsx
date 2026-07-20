import Link from "next/link";
import { formatRelative } from "@/lib/format";
import type { Ticket } from "@/lib/types";
import { PriorityBadge } from "./PriorityBadge";
import { StatusBadge } from "./StatusBadge";

export function TicketCard({ ticket }: { ticket: Ticket }) {
  return (
    <Link
      href={`/tickets/${ticket.id}`}
      className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-300 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="font-mono">{ticket.reference}</span>
          <span aria-hidden>·</span>
          <span>{formatRelative(ticket.createdAt)}</span>
        </div>
        <StatusBadge status={ticket.status} />
      </div>

      <h3 className="mt-2 line-clamp-1 text-base font-semibold text-slate-900">
        {ticket.subject}
      </h3>
      <p className="mt-1 line-clamp-2 flex-1 text-sm text-slate-500">
        {ticket.description}
      </p>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
        <span className="truncate">{ticket.requesterName}</span>
        <div className="flex items-center gap-2">
          {ticket.responseCount > 0 && (
            <span className="inline-flex items-center gap-1" title="Responses">
              💬 {ticket.responseCount}
            </span>
          )}
          <PriorityBadge priority={ticket.priority} />
        </div>
      </div>
    </Link>
  );
}
