"use client";

import { Shield, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useAdmin } from "@/context/AdminContext";

/**
 * Header control to enter/exit "admin mode". Entering admin mode stores the
 * admin token (used as the `x-admin-token` header for admin-only API calls).
 */
export function AdminToggle() {
  const { isAdmin, setAdminToken } = useAdmin();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");

  if (isAdmin) {
    return (
      <div className="flex items-center gap-1.5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
          <ShieldCheck className="size-3.5" />
          Admin
        </span>
        <Button variant="ghost" size="sm" onClick={() => setAdminToken(null)}>
          Exit
        </Button>
      </div>
    );
  }

  function enable() {
    if (!value.trim()) return;
    setAdminToken(value);
    setOpen(false);
    setValue("");
  }

  return (
    <div className="relative">
      <Button variant="secondary" size="sm" onClick={() => setOpen((o) => !o)}>
        <Shield />
        Admin
      </Button>

      {open && (
        <>
          <button
            className="fixed inset-0 z-10 cursor-default"
            aria-hidden
            tabIndex={-1}
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 z-20 mt-2 w-72 rounded-xl border border-zinc-200 bg-white p-3 shadow-lg shadow-zinc-900/5">
            <label htmlFor="admin-token" className="text-xs font-medium text-zinc-700">
              Admin token
            </label>
            <input
              id="admin-token"
              type="password"
              value={value}
              autoFocus
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && enable()}
              placeholder="x-admin-token"
              className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-sm outline-none transition focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/10"
            />
            <p className="mt-1.5 text-xs text-zinc-400">
              Demo token:{" "}
              <code className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-[11px] text-zinc-600">
                dev-admin-secret-change-me
              </code>
            </p>
            <div className="mt-3 flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button size="sm" disabled={!value.trim()} onClick={enable}>
                Enable
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
