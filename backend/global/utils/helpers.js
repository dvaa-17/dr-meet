/**
 * Helper Utility Functions
 * Common helper functions shared across all modules.
 */

/**
 * Validate that required fields are present in the request body.
 * @param {Object} body - Request body
 * @param {Array<string>} fields - Array of required field names
 * @returns {string|null} - Error message if validation fails, null otherwise
 */
const validateRequiredFields = (body, fields) => {
  const missingFields = fields.filter(
    (field) => body[field] === undefined || body[field] === null || body[field] === ''
  );

  if (missingFields.length > 0) {
    return `Missing required fields: ${missingFields.join(', ')}`;
  }

  return null;
};

/**
 * Sanitize user object by removing sensitive fields (e.g., password).
 * @param {Object} user - User object from database
 * @returns {Object} - Sanitized user object
 */
const sanitizeUser = (user) => {
  if (!user) return null;
  const { password, ...sanitizedUser } = user;
  return sanitizedUser;
};

module.exports = {
  validateRequiredFields,
  sanitizeUser,
};
