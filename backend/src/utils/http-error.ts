/**
 * Application-level HTTP error carrying a status code, a machine-readable
 * `code`, and optional `details`. Thrown from services/middleware and
 * translated into a JSON response by the central error handler.
 */
export class HttpError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(
    statusCode: number,
    message: string,
    options?: { code?: string; details?: unknown },
  ) {
    super(message);
    this.name = 'HttpError';
    this.statusCode = statusCode;
    this.code = options?.code ?? 'ERROR';
    this.details = options?.details;
    Error.captureStackTrace?.(this, HttpError);
  }

  static badRequest(message: string, details?: unknown): HttpError {
    return new HttpError(400, message, { code: 'BAD_REQUEST', details });
  }

  static unauthorized(message = 'Authentication required'): HttpError {
    return new HttpError(401, message, { code: 'UNAUTHORIZED' });
  }

  static forbidden(message = 'You do not have permission to perform this action'): HttpError {
    return new HttpError(403, message, { code: 'FORBIDDEN' });
  }

  static notFound(message = 'Resource not found'): HttpError {
    return new HttpError(404, message, { code: 'NOT_FOUND' });
  }

  static conflict(message: string): HttpError {
    return new HttpError(409, message, { code: 'CONFLICT' });
  }
}
