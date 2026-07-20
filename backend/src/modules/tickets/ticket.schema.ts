import { z } from 'zod';
import { TICKET_PRIORITIES, TICKET_STATUSES } from './ticket.constants';

/** Body schema for creating a ticket (public/user action). */
export const createTicketSchema = z.object({
  subject: z
    .string()
    .trim()
    .min(5, 'Subject must be at least 5 characters')
    .max(150, 'Subject must be at most 150 characters'),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(5000, 'Description must be at most 5000 characters'),
  requesterName: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be at most 100 characters'),
  requesterEmail: z
    .string()
    .trim()
    .toLowerCase()
    .email('A valid email address is required')
    .max(255),
  priority: z.enum(TICKET_PRIORITIES).default('MEDIUM'),
});
export type CreateTicketInput = z.infer<typeof createTicketSchema>;

/** Body schema for an admin status update. */
export const updateStatusSchema = z.object({
  status: z.enum(TICKET_STATUSES, {
    errorMap: () => ({ message: `Status must be one of: ${TICKET_STATUSES.join(', ')}` }),
  }),
});
export type UpdateStatusInput = z.infer<typeof updateStatusSchema>;

/** Body schema for an admin response. */
export const addResponseSchema = z.object({
  message: z
    .string()
    .trim()
    .min(2, 'Message must be at least 2 characters')
    .max(5000, 'Message must be at most 5000 characters'),
  authorName: z.string().trim().min(2).max(100).default('Support Agent'),
});
export type AddResponseInput = z.infer<typeof addResponseSchema>;

/** Query schema for listing/filtering tickets. */
export const listTicketsQuerySchema = z.object({
  status: z.enum(TICKET_STATUSES).optional(),
  priority: z.enum(TICKET_PRIORITIES).optional(),
  search: z.string().trim().max(150).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.enum(['newest', 'oldest']).default('newest'),
});
export type ListTicketsQuery = z.infer<typeof listTicketsQuerySchema>;

/** Route-param schema: numeric ticket id. */
export const ticketIdParamSchema = z.object({
  id: z.coerce.number().int().positive('Ticket id must be a positive integer'),
});
