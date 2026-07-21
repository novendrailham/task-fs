"use client";

import { ArrowLeft, FileWarning, Mail, ShieldCheck, User } from "lucide-react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/states";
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

  if (isLoading) {
    return (
      <div className="space-y-6">
        <BackLink />
        <DetailSkeleton />
      </div>
    );
  }

  if (error) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <div className="space-y-4">
        <BackLink />
        <ErrorState
          icon={notFound ? FileWarning : undefined}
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
      <header className="rounded-xl border border-zinc-200 bg-white p-5">
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-400">
          <span className="font-mono tabular-nums">{ticket.reference}</span>
          <span aria-hidden>·</span>
          <span>Opened {formatDateTime(ticket.createdAt)}</span>
        </div>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <h1 className="text-xl font-semibold tracking-tight text-zinc-900">{ticket.subject}</h1>
          <div className="flex shrink-0 items-center gap-2.5">
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
        </div>
        <dl className="mt-4 grid grid-cols-1 gap-3 border-t border-zinc-100 pt-4 text-sm sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <User className="size-4 shrink-0 text-zinc-400" />
            <dt className="sr-only">Requester</dt>
            <dd className="text-zinc-700">{ticket.requesterName}</dd>
          </div>
          <div className="flex items-center gap-2">
            <Mail className="size-4 shrink-0 text-zinc-400" />
            <dt className="sr-only">Email</dt>
            <dd className="break-all text-zinc-700">{ticket.requesterEmail}</dd>
          </div>
        </dl>
      </header>

      {/* Description */}
      <section className="rounded-xl border border-zinc-200 bg-white p-5">
        <h2 className="text-xs font-medium uppercase tracking-wide text-zinc-400">Description</h2>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-zinc-700">
          {ticket.description}
        </p>
      </section>

      {/* Admin panel */}
      {isAdmin && (
        <section className="rounded-xl border border-zinc-200 bg-white p-5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-zinc-500" />
            <h2 className="text-sm font-medium text-zinc-900">Admin controls</h2>
          </div>
          <div className="mt-3">
            <AdminStatusControl ticket={ticket} onUpdated={applyUpdate} />
          </div>
        </section>
      )}

      {/* Responses */}
      <section className="space-y-3">
        <h2 className="text-sm font-medium text-zinc-700">
          Responses{responses.length > 0 ? ` (${responses.length})` : ""}
        </h2>
        <ResponseList responses={responses} />

        {isAdmin ? (
          <div className="rounded-xl border border-zinc-200 bg-white p-5">
            <h3 className="text-sm font-medium text-zinc-700">Add a response</h3>
            <div className="mt-3">
              <AddResponseForm ticketId={ticket.id} onAdded={applyUpdate} />
            </div>
          </div>
        ) : (
          <p className="text-xs text-zinc-400">
            Enable <span className="font-medium text-zinc-500">Admin mode</span> to respond or change
            the status.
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
      className="inline-flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-900"
    >
      <ArrowLeft className="size-4" />
      Back to tickets
    </Link>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-zinc-200 bg-white p-5">
        <Skeleton className="h-3 w-44" />
        <Skeleton className="mt-3 h-6 w-2/3" />
        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-zinc-100 pt-4 sm:grid-cols-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-40" />
        </div>
      </div>
      <div className="rounded-xl border border-zinc-200 bg-white p-5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="mt-3 h-4 w-full" />
        <Skeleton className="mt-2 h-4 w-5/6" />
      </div>
    </div>
  );
}
