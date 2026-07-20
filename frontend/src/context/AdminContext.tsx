"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

const STORAGE_KEY = "support-desk.admin-token";

/*
 * The admin token lives in localStorage. We read it through
 * useSyncExternalStore — the React-recommended, SSR-safe way to subscribe to
 * an external store — which avoids hydration mismatches and cascading renders.
 */

const listeners = new Set<() => void>();

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

// On the server there is no token; this also matches the first client render.
function getServerSnapshot(): string | null {
  return null;
}

function writeToken(token: string | null): void {
  const normalized = token?.trim() ? token.trim() : null;
  try {
    if (normalized) window.localStorage.setItem(STORAGE_KEY, normalized);
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // storage may be unavailable (e.g. private mode); ignore
  }
  listeners.forEach((listener) => listener());
}

interface AdminContextValue {
  /** The admin token, or null when not in admin mode. */
  adminToken: string | null;
  isAdmin: boolean;
  setAdminToken: (token: string | null) => void;
}

const AdminContext = createContext<AdminContextValue | undefined>(undefined);

/**
 * Exposes the admin token to the app. When set, the UI reveals admin controls
 * and the token is attached to admin API calls.
 *
 * NOTE: this is a lightweight demo-grade scheme. See the README for how real
 * per-user authentication would replace it.
 */
export function AdminProvider({ children }: { children: ReactNode }) {
  const adminToken = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const setAdminToken = useCallback((token: string | null) => writeToken(token), []);

  const value = useMemo<AdminContextValue>(
    () => ({ adminToken, isAdmin: Boolean(adminToken), setAdminToken }),
    [adminToken, setAdminToken],
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used within an <AdminProvider>");
  return ctx;
}
