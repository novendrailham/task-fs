/** Shared API types — kept in sync with the backend DTOs. */

export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface TicketResponse {
  id: number;
  message: string;
  authorName: string;
  isStaff: boolean;
  createdAt: string;
}

export interface Ticket {
  id: number;
  reference: string;
  subject: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  requesterName: string;
  requesterEmail: string;
  createdAt: string;
  updatedAt: string;
  responseCount: number;
  responses?: TicketResponse[];
}

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface PaginatedTickets {
  data: Ticket[];
  pagination: Pagination;
}
