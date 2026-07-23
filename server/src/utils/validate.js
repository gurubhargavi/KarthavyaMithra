const validator = require('validator');
const AppError = require('./AppError');

/**
 * Validation middleware factory.
 *
 * Usage:
 *   validate({ name: 'required', email: 'required|email', age: 'numeric|min:18' })
 *
 * Rules (pipe-separated): required, email, url, numeric, min:N, max:N, in:val1,val2
 */
const validate = (rules) => {
  return (req, res, next) => {
    const errors = [];

    for (const [field, ruleStr] of Object.entries(rules)) {
      const value = req.body[field];
      const ruleList = ruleStr.split('|').map((r) => r.trim());

      for (const rule of ruleList) {
        if (rule === 'required') {
          if (value === undefined || value === null || (typeof value === 'string' && !value.trim())) {
            errors.push(`${field} is required`);
            break; // no need to check further rules for this field
          }
        } else if (rule === 'email') {
          if (value && !validator.isEmail(String(value))) {
            errors.push(`${field} must be a valid email`);
          }
        } else if (rule === 'url') {
          if (value && !validator.isURL(String(value))) {
            errors.push(`${field} must be a valid URL`);
          }
        } else if (rule === 'numeric') {
          if (value !== undefined && value !== null && !validator.isNumeric(String(value))) {
            errors.push(`${field} must be a number`);
          }
        } else if (rule.startsWith('min:')) {
          const min = Number(rule.split(':')[1]);
          if (typeof value === 'string' && value.length < min) {
            errors.push(`${field} must be at least ${min} characters`);
          } else if (typeof value === 'number' && value < min) {
            errors.push(`${field} must be at least ${min}`);
          }
        } else if (rule.startsWith('max:')) {
          const max = Number(rule.split(':')[1]);
          if (typeof value === 'string' && value.length > max) {
            errors.push(`${field} must be no more than ${max} characters`);
          } else if (typeof value === 'number' && value > max) {
            errors.push(`${field} must be no more than ${max}`);
          }
        } else if (rule.startsWith('in:')) {
          const allowed = rule.split(':')[1].split(',');
          if (value && !allowed.includes(value)) {
            errors.push(`${field} must be one of: ${allowed.join(', ')}`);
          }
        }
      }
    }

    if (errors.length > 0) {
      return next(AppError.badRequest(errors.join('; ')));
    }

    next();
  };
};

/**
 * Middleware to validate MongoDB ObjectId params.
 */
const validateObjectId = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];
    if (!id || !validator.isMongoId(id)) {
      // We use string IDs (community-xxx, user-xxx etc), so check if it matches our pattern
      if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) {
        return next(AppError.badRequest(`Invalid ${paramName}`));
      }
    }
    next();
  };
};

module.exports = { validate, validateObjectId };

