"use client";

import { cn } from "@/lib/cn";
import { STATUS_META, STATUS_ORDER } from "@/lib/constants";
import type { TicketStatus } from "@/lib/types";

export type StatusFilterValue = TicketStatus | "ALL";

const OPTIONS: { value: StatusFilterValue; label: string }[] = [
  { value: "ALL", label: "All" },
  ...STATUS_ORDER.map((s) => ({ value: s, label: STATUS_META[s].label })),
];

export function StatusFilter({
  value,
  onChange,
}: {
  value: StatusFilterValue;
  onChange: (value: StatusFilterValue) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Filter tickets by status"
      className="inline-flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1"
    >
      {OPTIONS.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              active
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-700",
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
