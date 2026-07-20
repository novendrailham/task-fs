import type {
  PaginatedTickets,
  Ticket,
  TicketPriority,
  TicketStatus,
} from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export interface FieldError {
  path: string;
  message: string;
}

/** Error thrown for any non-2xx API response, carrying structured details. */
export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly details?: FieldError[];

  constructor(message: string, status: number, code?: string, details?: FieldError[]) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  adminToken?: string | null;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, adminToken, headers, ...rest } = options;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...rest,
      headers: {
        'Content-Type': 'application/json',
        ...(adminToken ? { 'x-admin-token': adminToken } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    // Network-level failure (server down, CORS, offline, ...).
    throw new ApiError(
      'Could not reach the server. Please check that the API is running.',
      0,
      'NETWORK_ERROR',
    );
  }

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const payload = isJson ? await response.json() : null;

  if (!response.ok) {
    const err = payload?.error;
    throw new ApiError(
      err?.message ?? `Request failed with status ${response.status}`,
      response.status,
      err?.code,
      err?.details,
    );
  }

  return payload as T;
}

export interface ListTicketsParams {
  status?: TicketStatus;
  priority?: TicketPriority;
  search?: string;
  page?: number;
  pageSize?: number;
  sort?: 'newest' | 'oldest';
}

function toQueryString(params: ListTicketsParams): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

export interface CreateTicketPayload {
  subject: string;
  description: string;
  requesterName: string;
  requesterEmail: string;
  priority: TicketPriority;
}

export interface AddResponsePayload {
  message: string;
  authorName: string;
}

/** Typed client for the ticket API. */
export const api = {
  listTickets: (params: ListTicketsParams = {}): Promise<PaginatedTickets> =>
    request<PaginatedTickets>(`/api/tickets${toQueryString(params)}`),

  getTicket: (id: number): Promise<Ticket> =>
    request<{ data: Ticket }>(`/api/tickets/${id}`).then((r) => r.data),

  createTicket: (payload: CreateTicketPayload): Promise<Ticket> =>
    request<{ data: Ticket }>('/api/tickets', { method: 'POST', body: payload }).then((r) => r.data),

  updateStatus: (id: number, status: TicketStatus, adminToken: string | null): Promise<Ticket> =>
    request<{ data: Ticket }>(`/api/tickets/${id}/status`, {
      method: 'PATCH',
      body: { status },
      adminToken,
    }).then((r) => r.data),

  addResponse: (id: number, payload: AddResponsePayload, adminToken: string | null): Promise<Ticket> =>
    request<{ data: Ticket }>(`/api/tickets/${id}/responses`, {
      method: 'POST',
      body: payload,
      adminToken,
    }).then((r) => r.data),
};
