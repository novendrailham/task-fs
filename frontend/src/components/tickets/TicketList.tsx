"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/states";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useTickets } from "@/hooks/useTickets";
import { PRIORITY_META, PRIORITY_ORDER } from "@/lib/constants";
import type { TicketPriority } from "@/lib/types";
import { StatusFilter, type StatusFilterValue } from "./StatusFilter";
import { TicketCard } from "./TicketCard";

const PAGE_SIZE = 9;

export function TicketList() {
  const [status, setStatus] = useState<StatusFilterValue>("ALL");
  const [priority, setPriority] = useState<TicketPriority | "ALL">("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(1);

  const search = useDebouncedValue(searchInput.trim(), 300);

  // Reset to the first page whenever a filter changes (event-driven, so no effect).
  const handleStatusChange = (value: StatusFilterValue) => {
    setStatus(value);
    setPage(1);
  };
  const handlePriorityChange = (value: TicketPriority | "ALL") => {
    setPriority(value);
    setPage(1);
  };
  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    setPage(1);
  };

  const { tickets, pagination, error, isLoading, isValidating, mutate } = useTickets({
    status: status === "ALL" ? undefined : status,
    priority: priority === "ALL" ? undefined : priority,
    search: search || undefined,
    page,
    pageSize: PAGE_SIZE,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Support tickets</h1>
          <p className="text-sm text-slate-500">Browse, filter and track support requests.</p>
        </div>
        <Link href="/tickets/new" className="shrink-0">
          <Button>+ New ticket</Button>
        </Link>
      </div>

      {/* Filter toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3 lg:flex-row lg:items-center lg:justify-between">
        <StatusFilter value={status} onChange={handleStatusChange} />
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <select
            aria-label="Filter by priority"
            value={priority}
            onChange={(e) => handlePriorityChange(e.target.value as TicketPriority | "ALL")}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
          >
            <option value="ALL">All priorities</option>
            {PRIORITY_ORDER.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_META[p].label} priority
              </option>
            ))}
          </select>
          <input
            type="search"
            value={searchInput}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search subject, description…"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 sm:w-64"
          />
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <LoadingState label="Loading tickets…" />
      ) : error ? (
        <ErrorState message={(error as Error).message} onRetry={() => mutate()} />
      ) : !tickets || tickets.length === 0 ? (
        <EmptyState
          title="No tickets found"
          message="Try adjusting your filters, or create a new ticket."
          action={
            <Link href="/tickets/new">
              <Button size="sm">Create a ticket</Button>
            </Link>
          }
        />
      ) : (
        <div className={isValidating ? "opacity-70 transition-opacity" : "transition-opacity"}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tickets.map((ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} />
            ))}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Page {pagination.page} of {pagination.totalPages} · {pagination.total} tickets
              </p>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
