import { cn } from "@/lib/cn";
import { PRIORITY_META } from "@/lib/constants";
import type { TicketPriority } from "@/lib/types";

/** Priority shown as a subtle dot + label, keeping status as the loud signal. */
export function PriorityBadge({
  priority,
  className,
}: {
  priority: TicketPriority;
  className?: string;
}) {
  const meta = PRIORITY_META[priority];
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 text-xs font-medium", meta.text, className)}
    >
      <span className={cn("size-1.5 rounded-full", meta.dot)} aria-hidden />
      {meta.label}
    </span>
  );
}
