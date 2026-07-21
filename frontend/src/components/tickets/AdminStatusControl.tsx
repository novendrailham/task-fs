"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useAdmin } from "@/context/AdminContext";
import { api, ApiError } from "@/lib/api";
import { cn } from "@/lib/cn";
import { ALLOWED_NEXT_STATUS, STATUS_META } from "@/lib/constants";
import type { Ticket, TicketStatus } from "@/lib/types";

export function AdminStatusControl({
  ticket,
  onUpdated,
}: {
  ticket: Ticket;
  onUpdated: (ticket: Ticket) => void;
}) {
  const { adminToken } = useAdmin();
  const [pending, setPending] = useState<TicketStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  const nextStatuses = ALLOWED_NEXT_STATUS[ticket.status];

  async function changeStatus(to: TicketStatus) {
    setPending(to);
    setError(null);
    try {
      const updated = await api.updateStatus(ticket.id, to, adminToken);
      onUpdated(updated);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to update status.");
    } finally {
      setPending(null);
    }
  }

  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">Change status</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {nextStatuses.map((status) => (
          <Button
            key={status}
            variant="secondary"
            size="sm"
            loading={pending === status}
            disabled={pending !== null}
            onClick={() => changeStatus(status)}
          >
            {pending !== status && (
              <span className={cn("size-1.5 rounded-full", STATUS_META[status].dot)} aria-hidden />
            )}
            Move to {STATUS_META[status].label}
          </Button>
        ))}
      </div>
      {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}
    </div>
  );
}
