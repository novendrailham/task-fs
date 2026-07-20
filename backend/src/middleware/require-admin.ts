import { timingSafeEqual } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { HttpError } from '../utils/http-error';

const ADMIN_HEADER = 'x-admin-token';

/**
 * Authorization guard for admin-only actions (status updates & responses).
 *
 * - No token provided      -> 401 Unauthorized
 * - Token provided, invalid -> 403 Forbidden
 *
 * This is a deliberately simple shared-secret scheme suitable for the scope
 * of this assessment; see the README "Security" / "Known limitations" notes
 * for how this would evolve into real per-user authentication.
 */
export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  const provided = req.header(ADMIN_HEADER);

  if (!provided) {
    throw HttpError.unauthorized(
      `Admin authentication required. Provide the "${ADMIN_HEADER}" header.`,
    );
  }

  if (!safeEqual(provided, env.ADMIN_TOKEN)) {
    throw HttpError.forbidden('Invalid admin credentials.');
  }

  next();
}

/** Length-checked, constant-time string comparison to avoid timing leaks. */
function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}
