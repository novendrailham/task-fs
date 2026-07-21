"use client";

import { LifeBuoy } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { AdminToggle } from "./AdminToggle";

function NavLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
        active ? "bg-zinc-100 text-zinc-900" : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900",
      )}
    >
      {children}
    </Link>
  );
}

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-20 border-b border-zinc-200/80 bg-zinc-50/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-zinc-900 text-white">
            <LifeBuoy className="size-4" />
          </span>
          <span className="hidden text-sm font-semibold tracking-tight text-zinc-900 sm:inline">
            Support Desk
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          <NavLink href="/" active={pathname === "/"}>
            Tickets
          </NavLink>
          <NavLink href="/tickets/new" active={pathname === "/tickets/new"}>
            New ticket
          </NavLink>
          <span className="mx-1 hidden h-5 w-px bg-zinc-200 sm:block" aria-hidden />
          <AdminToggle />
        </nav>
      </div>
    </header>
  );
}
