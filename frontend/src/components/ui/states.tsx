import { AlertCircle, RotateCw, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "./Button";

/** Error block with an optional retry action. */
export function ErrorState({
  icon: Icon = AlertCircle,
  title = "Something went wrong",
  message,
  onRetry,
}: {
  icon?: LucideIcon;
  title?: string;
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-4 rounded-xl border border-zinc-200 bg-white px-6 py-16 text-center"
    >
      <span className="flex size-11 items-center justify-center rounded-full bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-100">
        <Icon className="size-5" />
      </span>
      <div className="max-w-sm">
        <p className="font-medium text-zinc-900">{title}</p>
        {message && <p className="mt-1 text-sm text-zinc-500">{message}</p>}
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          <RotateCw /> Try again
        </Button>
      )}
    </div>
  );
}

/** Neutral empty-state block. */
export function EmptyState({
  icon: Icon,
  title,
  message,
  action,
}: {
  icon: LucideIcon;
  title: string;
  message?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-zinc-50 text-zinc-400 ring-1 ring-inset ring-zinc-100">
        <Icon className="size-5" />
      </span>
      <div className="max-w-sm">
        <p className="font-medium text-zinc-900">{title}</p>
        {message && <p className="mt-1 text-sm text-zinc-500">{message}</p>}
      </div>
      {action}
    </div>
  );
}
