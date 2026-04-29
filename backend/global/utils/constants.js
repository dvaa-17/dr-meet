/**
 * Application Constants
 * Centralized constants used across all modules/portals.
 */

// Valid user roles in the system
const ROLES = {
  DOCTOR: 'doctor',
  PATIENT: 'patient',
  PRE_EXAMINER: 'pre-examiner',
  RECEPTION: 'reception',
};

// Array of all valid roles (useful for validation)
const VALID_ROLES = Object.values(ROLES);

// HTTP Status Codes (commonly used)
const STATUS_CODES = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
};

// Token expiry duration
const TOKEN_EXPIRY = '24h';

module.exports = {
  ROLES,
  VALID_ROLES,
  STATUS_CODES,
  TOKEN_EXPIRY,
};
