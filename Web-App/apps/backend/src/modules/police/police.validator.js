const { body, param, validationResult } = require('express-validator');

const MAX_INT = 2147483647; // Postgres integer
const PHONE = /^[0-9 ()+-]+$/;
const PHONE_MESSAGE = 'phone may only contain digits, spaces, + - ( )';

const validateCreateStation = [
  body('station_name')
    .isString().withMessage('station_name must be a string').bail()
    .trim()
    .notEmpty().withMessage('station_name is required')
    .isLength({ max: 150 }).withMessage('station_name must be at most 150 characters'),
  body('address')
    .isString().withMessage('address must be a string').bail()
    .trim()
    .notEmpty().withMessage('address is required'),
  body('city')
    .isString().withMessage('city must be a string').bail()
    .trim()
    .notEmpty().withMessage('city is required')
    .isLength({ max: 100 }).withMessage('city must be at most 100 characters'),
  body('phone')
    .isString().withMessage('phone must be a string').bail()
    .trim()
    .notEmpty().withMessage('phone is required')
    .isLength({ max: 20 }).withMessage('phone must be at most 20 characters')
    .matches(PHONE).withMessage(PHONE_MESSAGE),
  body('email')
    .isString().withMessage('email must be a string').bail()
    .trim()
    .notEmpty().withMessage('email is required')
    .isEmail().withMessage('email must be a valid email address'),
  body('password')
    .isString().withMessage('password is required').bail()
    .isLength({ min: 8 }).withMessage('password must be at least 8 characters'),
];

const validateUpdateStation = [
  body('station_name').optional().isString().withMessage('station_name must be a string').bail().trim().notEmpty().isLength({ max: 150 }).withMessage('station_name is not valid'),
  body('address').optional().isString().withMessage('address must be a string').bail().trim().notEmpty().withMessage('address is not valid'),
  body('city').optional().isString().withMessage('city must be a string').bail().trim().notEmpty().isLength({ max: 100 }).withMessage('city is not valid'),
  body('phone').optional().isString().withMessage('phone must be a string').bail().trim().isLength({ max: 20 }).withMessage('phone must be at most 20 characters').matches(PHONE).withMessage(PHONE_MESSAGE),
  body('email').optional().isString().withMessage('email must be a string').bail().trim().isEmail().withMessage('email must be a valid email address'),
];

const validateDispatch = [
  body('incident_id')
    .notEmpty().withMessage('incident_id is required')
    .isInt({ min: 1, max: MAX_INT }).withMessage('incident_id must be a positive integer'),
  body('station_id')
    .notEmpty().withMessage('station_id is required')
    .isInt({ min: 1, max: MAX_INT }).withMessage('station_id must be a positive integer'),
];

const validateStatusUpdate = [
  body('dispatch_status')
    .notEmpty().withMessage('dispatch_status is required')
    .isIn(['En Route', 'Resolved']).withMessage('dispatch_status must be either "En Route" or "Resolved"'),
];

const validateStationIdParam = [
  param('station_id')
    .isInt({ min: 1, max: MAX_INT }).withMessage('station_id must be a positive integer'),
];

const validateStationId = [
  param('id')
    .isInt({ min: 1, max: MAX_INT }).withMessage('id must be a positive integer'),
];

const validateIncidentIdParam = [
  param('incident_id')
    .isInt({ min: 1, max: MAX_INT }).withMessage('incident_id must be a positive integer'),
];

const validateDispatchIdParam = [
  param('dispatch_id')
    .isInt({ min: 1, max: MAX_INT }).withMessage('dispatch_id must be a positive integer'),
];

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      error: errors.array().map((e) => e.msg).join(', '),
    });
  }
  next();
};

module.exports = {
  validateCreateStation,
  validateUpdateStation,
  validateDispatch,
  validateStatusUpdate,
  validateStationIdParam,
  validateStationId,
  validateIncidentIdParam,
  validateDispatchIdParam,
  handleValidationErrors,
};
