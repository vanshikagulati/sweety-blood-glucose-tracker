export function notFoundHandler(req, res) {
  return res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, _next) {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      message: 'Invalid JSON request body.',
    });
  }

  // Prisma unique constraint violation
  if (err?.code === 'P2002') {
    return res.status(409).json({
      message: 'A duplicate record already exists.',
    });
  }

  // Prisma record not found
  if (err?.code === 'P2025') {
    return res.status(404).json({
      message: 'Requested record was not found.',
    });
  }

  // Database connectivity error
  if (err?.code === 'P1001' || err?.code === 'P1002') {
    return res.status(503).json({
      message: 'Database is currently unavailable. Please verify PostgreSQL is running.',
    });
  }

  const statusCode = err?.statusCode || 500;
  const message =
    statusCode >= 500 && process.env.NODE_ENV === 'production'
      ? 'An unexpected server error occurred.'
      : err?.message || 'An unexpected server error occurred.';

  if (statusCode >= 500 && process.env.NODE_ENV !== 'test') {
    console.error('[Sweety API Error]', err);
  }

  return res.status(statusCode).json({
    message,
  });
}
