const { body, param, query, validationResult } = require('express-validator');
const { wrap } = require('../../middleware/errors');

// ISO8601 alone also allows week and ordinal dates, which Postgres rejects.
const DATE = /^(?!0000)\d{4}-\d{2}-\d{2}(T([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d{1,9})?)?(Z|[+-](0\d|1[0-4]):?[0-5]\d)?)?$/;
const dateFilter = (field) => query(field)
  .optional()
  .matches(DATE).bail().withMessage(`${field} must be a valid ISO date`)
  .isISO8601({ strict: true }).withMessage(`${field} must be a valid ISO date`);

// Helper: run validators and return 400 on failure
const validate = (validations) => {
  return wrap(async (req, res, next) => {
    for (const validation of validations) {
      await validation.run(req);
    }
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        error: errors.array().map((e) => e.msg).join(', '),
      });
    }
    next();
  });
};

// ─── Login ────────────────────────────────────────────────────────────────────

const validateLogin = validate([
  body('email')
    .isString().withMessage('Email is required').bail()
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Must be a valid email'),
  body('password')
    .isString().withMessage('Password is required').bail()
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
]);

// ─── ID Params ────────────────────────────────────────────────────────────────

const validateIdParam = validate([
  param('id')
    .isInt({ min: 1, max: 2147483647 }).withMessage('ID must be a positive integer'),
]);

// ─── Report Filters ───────────────────────────────────────────────────────────

const validateReportFilters = validate([
  dateFilter('from_date'),
  dateFilter('to_date'),
  query('department')
    .optional()
    .isIn(['Hospital', 'Police', 'Both']).withMessage('department must be Hospital, Police, or Both'),
]);

// ─── Incident Filters ────────────────────────────────────────────────────────

const validateIncidentFilters = validate([
  query('status')
    .optional()
    .isIn(['active', 'resolved']).withMessage('status must be active or resolved'),
  dateFilter('from_date'),
  dateFilter('to_date'),
]);

const validateActivityLog = validate([
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('limit must be between 1 and 100'),
]);

module.exports = {
  validateActivityLog,
  validateLogin,
  validateIdParam,
  validateReportFilters,
  validateIncidentFilters,
};
