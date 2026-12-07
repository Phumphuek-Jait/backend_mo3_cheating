const statusCodes = {
  400: 'BAD_REQUEST', 401: 'UNAUTHENTICATED', 403: 'FORBIDDEN',
  404: 'NOT_FOUND', 409: 'CONFLICT', 413: 'PAYLOAD_TOO_LARGE',
  415: 'UNSUPPORTED_MEDIA_TYPE', 422: 'VALIDATION_FAILED',
  500: 'INTERNAL_SERVER_ERROR', 503: 'SERVICE_UNAVAILABLE',
};

export class AppError extends Error {
  constructor(statusCode, message, code = statusCodes[statusCode] ?? 'REQUEST_ERROR') {
    super(message); this.statusCode = statusCode; this.code = code;
  }
}

// ลงทะเบียนหลัง routes และก่อน errorHandler
export function notFound(req, res, next) {
  return next(new AppError(404, 'Route not found'));
}
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const mapped = {
    P2002: [409, 'UNIQUE_CONFLICT', 'Duplicate value'],
    P2003: [409, 'RELATION_CONFLICT', 'Related record constraint failed'],
    P2025: [404, 'NOT_FOUND', 'Record not found'],
  }[err.code];
  if (mapped) return res.status(mapped[0]).json({ success: false, error: { code: mapped[1], message: mapped[2] } });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ success: false, error: { code: 'INVALID_JSON', message: 'Malformed JSON' } });
  if (err.type === 'entity.too.large') return res.status(413).json({ success: false, error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request body too large' } });
  if (err instanceof AppError) return res.status(err.statusCode).json({ success: false, error: { code: err.code, message: err.message } });
  console.error(err);
  return res.status(500).json({ success: false, error: { code: 'INTERNAL_SERVER_ERROR', message: 'Internal server error' } });
}
