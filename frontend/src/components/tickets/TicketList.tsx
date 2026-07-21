"use client";

import { Inbox, Plus, Search, SearchX } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useTickets } from "@/hooks/useTickets";
import { PRIORITY_META, PRIORITY_ORDER } from "@/lib/constants";
import type { TicketPriority } from "@/lib/types";
import { StatusFilter, type StatusFilterValue } from "./StatusFilter";
import { TicketCard } from "./TicketCard";
import { TicketCardSkeleton } from "./TicketCardSkeleton";

const PAGE_SIZE = 9;

const inputClass =
  "h-9 rounded-lg border border-zinc-200 bg-white text-sm text-zinc-700 outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/10";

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

  const hasFilters = status !== "ALL" || priority !== "ALL" || search !== "";

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Support tickets</h1>
          <p className="mt-0.5 text-sm text-zinc-500">Browse, filter and track support requests.</p>
        </div>
        <Link href="/tickets/new" className="shrink-0">
          <Button>
            <Plus /> New ticket
          </Button>
        </Link>
      </div>

      {/* Filter toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-2.5 lg:flex-row lg:items-center lg:justify-between">
        <StatusFilter value={status} onChange={handleStatusChange} />
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <select
            aria-label="Filter by priority"
            value={priority}
            onChange={(e) => handlePriorityChange(e.target.value as TicketPriority | "ALL")}
            className={`${inputClass} px-3`}
          >
            <option value="ALL">All priorities</option>
            {PRIORITY_ORDER.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_META[p].label} priority
              </option>
            ))}
          </select>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search tickets…"
              className={`${inputClass} w-full pl-8 pr-3 sm:w-64`}
            />
          </div>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <TicketCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={(error as Error).message} onRetry={() => mutate()} />
      ) : !tickets || tickets.length === 0 ? (
        <EmptyState
          icon={hasFilters ? SearchX : Inbox}
          title={hasFilters ? "No matching tickets" : "No tickets yet"}
          message={
            hasFilters
              ? "Try adjusting your filters or search terms."
              : "Create your first ticket to get started."
          }
          action={
            <Link href="/tickets/new">
              <Button size="sm">
                <Plus /> New ticket
              </Button>
            </Link>
          }
        />
      ) : (
        <div className={isValidating ? "opacity-60 transition-opacity" : "transition-opacity"}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tickets.map((ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} />
            ))}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between">
              <p className="text-sm tabular-nums text-zinc-500">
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
