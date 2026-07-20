import type { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { HttpError } from '../../utils/http-error';
import { canTransition, type TicketStatus } from './ticket.constants';
import { toTicketDTO, type TicketDTO } from './ticket.mapper';
import type {
  AddResponseInput,
  CreateTicketInput,
  ListTicketsQuery,
  UpdateStatusInput,
} from './ticket.schema';

export interface PaginatedTickets {
  data: TicketDTO[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

/** List tickets with optional status/priority/search filters and pagination. */
export async function listTickets(query: ListTicketsQuery): Promise<PaginatedTickets> {
  const { status, priority, search, page, pageSize, sort } = query;

  const where: Prisma.TicketWhereInput = {
    ...(status ? { status } : {}),
    ...(priority ? { priority } : {}),
    ...(search
      ? {
          OR: [
            { subject: { contains: search } },
            { description: { contains: search } },
            { requesterName: { contains: search } },
          ],
        }
      : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.ticket.findMany({
      where,
      orderBy: { createdAt: sort === 'oldest' ? 'asc' : 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { _count: { select: { responses: true } } },
    }),
    prisma.ticket.count({ where }),
  ]);

  return {
    data: rows.map(toTicketDTO),
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    },
  };
}

/** Fetch a single ticket (with its responses) or throw 404. */
export async function getTicketById(id: number): Promise<TicketDTO> {
  const ticket = await prisma.ticket.findUnique({
    where: { id },
    include: { responses: { orderBy: { createdAt: 'asc' } } },
  });
  if (!ticket) throw HttpError.notFound(`Ticket #${id} was not found.`);
  return toTicketDTO(ticket);
}

/** Create a new ticket. New tickets always start in the OPEN state. */
export async function createTicket(input: CreateTicketInput): Promise<TicketDTO> {
  const ticket = await prisma.ticket.create({
    data: {
      subject: input.subject,
      description: input.description,
      requesterName: input.requesterName,
      requesterEmail: input.requesterEmail,
      priority: input.priority,
      status: 'OPEN',
    },
    include: { responses: true },
  });
  return toTicketDTO(ticket);
}

/** Update a ticket's status, enforcing the allowed-transition state machine. */
export async function updateTicketStatus(
  id: number,
  input: UpdateStatusInput,
): Promise<TicketDTO> {
  const existing = await prisma.ticket.findUnique({ where: { id } });
  if (!existing) throw HttpError.notFound(`Ticket #${id} was not found.`);

  const from = existing.status as TicketStatus;
  const to = input.status;

  if (from === to) {
    throw HttpError.conflict(`Ticket is already "${to}".`);
  }
  if (!canTransition(from, to)) {
    throw HttpError.conflict(`Cannot change status from "${from}" to "${to}".`);
  }

  const updated = await prisma.ticket.update({
    where: { id },
    data: { status: to },
    include: { responses: { orderBy: { createdAt: 'asc' } } },
  });
  return toTicketDTO(updated);
}

/** Add a response to a ticket and return the refreshed ticket. */
export async function addResponse(id: number, input: AddResponseInput): Promise<TicketDTO> {
  const existing = await prisma.ticket.findUnique({ where: { id } });
  if (!existing) throw HttpError.notFound(`Ticket #${id} was not found.`);

  // Create the response and bump the ticket's updatedAt in one round-trip each.
  await prisma.response.create({
    data: {
      ticketId: id,
      message: input.message,
      authorName: input.authorName,
      isStaff: true,
    },
  });

  const updated = await prisma.ticket.update({
    where: { id },
    data: { updatedAt: new Date() },
    include: { responses: { orderBy: { createdAt: 'asc' } } },
  });
  return toTicketDTO(updated);
}
