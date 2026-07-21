import { formatDateTime } from "@/lib/format";
import type { TicketResponse } from "@/lib/types";

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function ResponseList({ responses }: { responses: TicketResponse[] }) {
  if (responses.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-zinc-200 bg-white px-4 py-8 text-center text-sm text-zinc-400">
        No responses yet.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {responses.map((response) => (
        <li key={response.id} className="rounded-xl border border-zinc-200 bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden
                className="flex size-7 items-center justify-center rounded-full bg-zinc-900 text-[10px] font-semibold text-white"
              >
                {initials(response.authorName)}
              </span>
              <span className="text-sm font-medium text-zinc-800">{response.authorName}</span>
              {response.isStaff && (
                <span className="rounded-full bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500">
                  Staff
                </span>
              )}
            </div>
            <time className="text-xs tabular-nums text-zinc-400" dateTime={response.createdAt}>
              {formatDateTime(response.createdAt)}
            </time>
          </div>
          <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-zinc-600">
            {response.message}
          </p>
        </li>
      ))}
    </ul>
  );
}
