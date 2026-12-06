/**
 * Global error handling middleware
 */
function errorHandler(err, req, res, next) {
  console.error(`[${new Date().toISOString()}] Error:`, err);

  // PostgreSQL constraint violations
  if (err.code === '23505') {
    return res.status(409).json({
      error: 'Duplicate entry',
      detail: err.detail || 'A record with this value already exists.',
    });
  }

  if (err.code === '23503') {
    return res.status(400).json({
      error: 'Reference error',
      detail: err.detail || 'Referenced record does not exist.',
    });
  }

  if (err.code === '23514') {
    return res.status(400).json({
      error: 'Constraint violation',
      detail: err.detail || 'Invalid value for this field.',
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: 'Invalid token' });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'Token expired' });
  }

  // Validation errors
  if (err.status === 400 || err.statusCode === 400) {
    return res.status(400).json({ error: err.message });
  }

  // Default 500
  const status = err.status || err.statusCode || 500;
  const message = process.env.NODE_ENV === 'production'
    ? 'Internal server error'
    : err.message || 'Internal server error';

  res.status(status).json({ error: message });
}

module.exports = errorHandler;
