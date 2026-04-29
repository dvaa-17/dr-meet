/**
 * Authentication Middleware
 * Verifies JWT tokens and attaches user data to the request object.
 * Supports role-based access control.
 */

const jwt = require('jsonwebtoken');
const { sendError } = require('../utils/responseHandler');
const { STATUS_CODES } = require('../utils/constants');

/**
 * Verify JWT token from Authorization header.
 * Attaches decoded user payload to req.user on success.
 */
const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, STATUS_CODES.UNAUTHORIZED, 'Access denied. No token provided.');
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user info to request for downstream use
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return sendError(res, STATUS_CODES.UNAUTHORIZED, 'Token has expired. Please login again.');
    }
    return sendError(res, STATUS_CODES.UNAUTHORIZED, 'Invalid token.');
  }
};

/**
 * Role-based authorization middleware.
 * Checks if the authenticated user's role is in the allowed roles list.
 * @param  {...string} allowedRoles - Roles permitted to access the route
 * @returns {Function} Express middleware
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return sendError(
        res,
        STATUS_CODES.FORBIDDEN,
        'Access denied. You do not have permission to access this resource.'
      );
    }
    next();
  };
};

module.exports = { authenticate, authorize };
