/**
 * Validation Middleware
 * Reusable request body validation middleware factory.
 */

const { sendError } = require('../utils/responseHandler');
const { STATUS_CODES } = require('../utils/constants');
const { validateRequiredFields } = require('../utils/helpers');

/**
 * Middleware factory that validates required fields in the request body.
 * @param {Array<string>} requiredFields - Fields that must be present and non-empty
 * @returns {Function} Express middleware
 */
const validateBody = (requiredFields) => {
  return (req, res, next) => {
    const error = validateRequiredFields(req.body, requiredFields);
    if (error) {
      return sendError(res, STATUS_CODES.BAD_REQUEST, error);
    }
    next();
  };
};

module.exports = { validateBody };
