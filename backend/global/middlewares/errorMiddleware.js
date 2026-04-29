/**
 * Global Error Handling Middleware
 * Catches all unhandled errors and returns a standardized error response.
 */

const { sendError } = require('../utils/responseHandler');
const { STATUS_CODES } = require('../utils/constants');

/**
 * 404 Not Found handler — catches requests to undefined routes.
 */
const notFoundHandler = (req, res, next) => {
  return sendError(res, STATUS_CODES.NOT_FOUND, `Route not found: ${req.method} ${req.originalUrl}`);
};

/**
 * Global error handler — catches all errors thrown in the app.
 * In development, includes the error stack trace.
 */
const errorHandler = (err, req, res, next) => {
  console.error('🔥 Error:', err.message);
  console.error(err.stack);

  const statusCode = err.statusCode || STATUS_CODES.INTERNAL_SERVER_ERROR;
  const message = err.message || 'Internal Server Error';

  return sendError(res, statusCode, message, process.env.NODE_ENV === 'development' ? { stack: err.stack } : null);
};

module.exports = { notFoundHandler, errorHandler };
