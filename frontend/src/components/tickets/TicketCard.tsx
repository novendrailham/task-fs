import { MessageSquare } from "lucide-react";
import Link from "next/link";
import { formatRelative } from "@/lib/format";
import type { Ticket } from "@/lib/types";
import { PriorityBadge } from "./PriorityBadge";
import { StatusBadge } from "./StatusBadge";

export function TicketCard({ ticket }: { ticket: Ticket }) {
  return (
    <Link
      href={`/tickets/${ticket.id}`}
      className="group flex h-full flex-col rounded-xl border border-zinc-200 bg-white p-4 transition-all hover:border-zinc-300 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-xs text-zinc-400">
          <span className="font-mono tabular-nums">{ticket.reference}</span>
          <span aria-hidden>·</span>
          <span>{formatRelative(ticket.createdAt)}</span>
        </div>
        <StatusBadge status={ticket.status} />
      </div>

      <h3 className="mt-2.5 line-clamp-1 font-medium text-zinc-900">{ticket.subject}</h3>
      <p className="mt-1 line-clamp-2 flex-1 text-sm leading-relaxed text-zinc-500">
        {ticket.description}
      </p>

      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-zinc-100 pt-3 text-xs text-zinc-500">
        <span className="truncate">{ticket.requesterName}</span>
        <div className="flex items-center gap-3">
          {ticket.responseCount > 0 && (
            <span className="inline-flex items-center gap-1 text-zinc-400" title="Responses">
              <MessageSquare className="size-3.5" />
              {ticket.responseCount}
            </span>
          )}
          <PriorityBadge priority={ticket.priority} />
        </div>
      </div>
    </Link>
  );
}
