import type { Request, Response } from 'express';

/** Catch-all for unmatched routes -> 404 with a consistent error envelope. */
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: `Route not found: ${req.method} ${req.originalUrl}`,
    },
  });
}
