import type { Response as ResponseModel, Ticket as TicketModel } from '@prisma/client';
import {
  formatTicketReference,
  type TicketPriority,
  type TicketStatus,
} from './ticket.constants';

/**
 * Data-transfer objects returned by the API. These decouple the wire format
 * from the Prisma models: dates are serialised to ISO strings and a
 * human-friendly `reference` is derived from the id.
 */
export interface ResponseDTO {
  id: number;
  message: string;
  authorName: string;
  isStaff: boolean;
  createdAt: string;
}

export interface TicketDTO {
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
  responses?: ResponseDTO[];
}

type TicketWithRelations = TicketModel & {
  responses?: ResponseModel[];
  _count?: { responses: number };
};

export function toResponseDTO(response: ResponseModel): ResponseDTO {
  return {
    id: response.id,
    message: response.message,
    authorName: response.authorName,
    isStaff: response.isStaff,
    createdAt: response.createdAt.toISOString(),
  };
}

export function toTicketDTO(ticket: TicketWithRelations): TicketDTO {
  const responses = ticket.responses;
  return {
    id: ticket.id,
    reference: formatTicketReference(ticket.id),
    subject: ticket.subject,
    description: ticket.description,
    status: ticket.status as TicketStatus,
    priority: ticket.priority as TicketPriority,
    requesterName: ticket.requesterName,
    requesterEmail: ticket.requesterEmail,
    createdAt: ticket.createdAt.toISOString(),
    updatedAt: ticket.updatedAt.toISOString(),
    responseCount: ticket._count?.responses ?? responses?.length ?? 0,
    ...(responses ? { responses: responses.map(toResponseDTO) } : {}),
  };
}
