import { cn } from "@/lib/cn";

/** Animated placeholder block used to build content-shaped loading states. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-zinc-100", className)} aria-hidden />;
}
