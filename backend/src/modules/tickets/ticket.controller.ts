import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/async-handler';
import {
  addResponseSchema,
  createTicketSchema,
  listTicketsQuerySchema,
  ticketIdParamSchema,
  updateStatusSchema,
} from './ticket.schema';
import * as ticketService from './ticket.service';

/** GET /api/tickets — list & filter tickets (paginated). */
export const list = asyncHandler(async (req: Request, res: Response) => {
  const query = listTicketsQuerySchema.parse(req.query);
  const result = await ticketService.listTickets(query);
  res.status(200).json(result);
});

/** GET /api/tickets/:id — ticket details with responses. */
export const getOne = asyncHandler(async (req: Request, res: Response) => {
  const { id } = ticketIdParamSchema.parse(req.params);
  const ticket = await ticketService.getTicketById(id);
  res.status(200).json({ data: ticket });
});

/** POST /api/tickets — create a ticket. */
export const create = asyncHandler(async (req: Request, res: Response) => {
  const input = createTicketSchema.parse(req.body);
  const ticket = await ticketService.createTicket(input);
  res.status(201).json({ data: ticket });
});

/** PATCH /api/tickets/:id/status — admin: update status. */
export const updateStatus = asyncHandler(async (req: Request, res: Response) => {
  const { id } = ticketIdParamSchema.parse(req.params);
  const input = updateStatusSchema.parse(req.body);
  const ticket = await ticketService.updateTicketStatus(id, input);
  res.status(200).json({ data: ticket });
});

/** POST /api/tickets/:id/responses — admin: add a response. */
export const respond = asyncHandler(async (req: Request, res: Response) => {
  const { id } = ticketIdParamSchema.parse(req.params);
  const input = addResponseSchema.parse(req.body);
  const ticket = await ticketService.addResponse(id, input);
  res.status(201).json({ data: ticket });
});
