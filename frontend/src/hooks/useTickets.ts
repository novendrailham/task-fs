'use client';

import useSWR from 'swr';
import { api, type ListTicketsParams } from '@/lib/api';
import type { PaginatedTickets } from '@/lib/types';

/** SWR hook for the (filterable, paginated) ticket list. */
export function useTickets(params: ListTicketsParams) {
  const { data, error, isLoading, isValidating, mutate } = useSWR<PaginatedTickets>(
    ['tickets', params],
    () => api.listTickets(params),
    { keepPreviousData: true },
  );

  return {
    tickets: data?.data,
    pagination: data?.pagination,
    error,
    isLoading,
    isValidating,
    mutate,
  };
}
