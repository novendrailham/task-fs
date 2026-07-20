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
      <p className="rounded-lg border border-dashed border-slate-200 bg-white px-4 py-6 text-center text-sm text-slate-400">
        No responses yet.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {responses.map((response) => (
        <li key={response.id} className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                aria-hidden
                className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-[11px] font-semibold text-indigo-700"
              >
                {initials(response.authorName)}
              </span>
              <span className="text-sm font-medium text-slate-800">{response.authorName}</span>
              {response.isStaff && (
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-600 ring-1 ring-inset ring-indigo-600/20">
                  Staff
                </span>
              )}
            </div>
            <time className="text-xs text-slate-400" dateTime={response.createdAt}>
              {formatDateTime(response.createdAt)}
            </time>
          </div>
          <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{response.message}</p>
        </li>
      ))}
    </ul>
  );
}
