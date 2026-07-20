"use client";

import Link from "next/link";
import { ErrorState, LoadingState } from "@/components/ui/states";
import { useAdmin } from "@/context/AdminContext";
import { useTicket } from "@/hooks/useTicket";
import { ApiError } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { Ticket } from "@/lib/types";
import { AddResponseForm } from "./AddResponseForm";
import { AdminStatusControl } from "./AdminStatusControl";
import { PriorityBadge } from "./PriorityBadge";
import { ResponseList } from "./ResponseList";
import { StatusBadge } from "./StatusBadge";

export function TicketDetail({ ticketId }: { ticketId: number }) {
  const { ticket, error, isLoading, mutate } = useTicket(ticketId);
  const { isAdmin } = useAdmin();

  // Replace the cached ticket with the fresh copy returned by admin mutations.
  function applyUpdate(updated: Ticket) {
    void mutate(updated, { revalidate: false });
  }

  if (isLoading) return <LoadingState label="Loading ticket…" />;

  if (error) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <div className="space-y-4">
        <BackLink />
        <ErrorState
          title={notFound ? "Ticket not found" : "Could not load ticket"}
          message={
            notFound
              ? "This ticket may have been removed, or the link is incorrect."
              : (error as Error).message
          }
          onRetry={notFound ? undefined : () => mutate()}
        />
      </div>
    );
  }

  if (!ticket) return null;

  const responses = ticket.responses ?? [];

  return (
    <div className="space-y-6">
      <BackLink />

      {/* Header */}
      <header className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <span className="font-mono">{ticket.reference}</span>
          <span aria-hidden>·</span>
          <span>Opened {formatDateTime(ticket.createdAt)}</span>
        </div>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <h1 className="text-xl font-bold tracking-tight text-slate-900">{ticket.subject}</h1>
          <div className="flex shrink-0 items-center gap-2">
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
        </div>
        <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Requester</dt>
            <dd className="mt-0.5 text-slate-700">{ticket.requesterName}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Email</dt>
            <dd className="mt-0.5 break-all text-slate-700">{ticket.requesterEmail}</dd>
          </div>
        </dl>
      </header>

      {/* Description */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400">Description</h2>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
          {ticket.description}
        </p>
      </section>

      {/* Admin panel */}
      {isAdmin && (
        <section className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-5">
          <h2 className="text-sm font-semibold text-indigo-900">Admin controls</h2>
          <div className="mt-3">
            <AdminStatusControl ticket={ticket} onUpdated={applyUpdate} />
          </div>
        </section>
      )}

      {/* Responses */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-700">
            Responses{responses.length > 0 ? ` (${responses.length})` : ""}
          </h2>
        </div>
        <ResponseList responses={responses} />

        {isAdmin ? (
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-700">Add a response</h3>
            <div className="mt-3">
              <AddResponseForm ticketId={ticket.id} onAdded={applyUpdate} />
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-400">
            Enable <span className="font-medium">Admin mode</span> to respond or change the status.
          </p>
        )}
      </section>
    </div>
  );
}

function BackLink() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-1 text-sm text-slate-500 transition-colors hover:text-slate-700"
    >
      <span aria-hidden>←</span> Back to tickets
    </Link>
  );
}
