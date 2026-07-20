'use client';

import useSWR from 'swr';
import { api } from '@/lib/api';
import type { Ticket } from '@/lib/types';

/** SWR hook for a single ticket (with its responses). */
export function useTicket(id: number | null) {
  const { data, error, isLoading, mutate } = useSWR<Ticket>(
    id !== null ? ['ticket', id] : null,
    () => api.getTicket(id as number),
  );

  return { ticket: data, error, isLoading, mutate };
}
