import { Router } from 'express';
import { requireAdmin } from '../../middleware/require-admin';
import * as controller from './ticket.controller';

export const ticketRouter = Router();

// ---- Public (user) endpoints ----
ticketRouter.get('/', controller.list);
ticketRouter.post('/', controller.create);
ticketRouter.get('/:id', controller.getOne);

// ---- Admin-only endpoints (require x-admin-token) ----
ticketRouter.patch('/:id/status', requireAdmin, controller.updateStatus);
ticketRouter.post('/:id/responses', requireAdmin, controller.respond);
