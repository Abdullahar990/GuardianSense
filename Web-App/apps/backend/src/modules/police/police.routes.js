const express = require('express');
const router = express.Router();
const controller = require('./police.controller');
const validator = require('./police.validator');
const { requireRole, ownOnly, notInDemo } = require('../../middleware/auth');

const responder = requireRole('police', 'admin');
const admin = requireRole('admin');
const own = ownOnly((req) => req.params.id);

// ─── Dispatch & Incident Routes (Must be defined before /:id) ───────────────

// GET /api/police/incidents/active
router.get(
  '/incidents/active',
  responder,
  controller.getActiveIncidents
);

// GET /api/police/:station_id/dispatches
router.get(
  '/:station_id/dispatches',
  responder,
  validator.validateStationIdParam,
  validator.handleValidationErrors,
  ownOnly((req) => req.params.station_id),
  controller.getDispatchesByStation
);

// POST /api/police/dispatch
router.post(
  '/dispatch',
  responder,
  validator.validateDispatch,
  validator.handleValidationErrors,
  ownOnly((req) => req.body.station_id),
  controller.createDispatch
);

// GET /api/police/dispatch/:incident_id
router.get(
  '/dispatch/:incident_id',
  responder,
  validator.validateIncidentIdParam,
  validator.handleValidationErrors,
  controller.getDispatchForIncident
);

// PATCH /api/police/dispatch/:dispatch_id/status
router.patch(
  '/dispatch/:dispatch_id/status',
  responder,
  validator.validateDispatchIdParam,
  validator.validateStatusUpdate,
  validator.handleValidationErrors,
  controller.updateDispatchStatus
);

// ─── Police Station CRUD Routes ─────────────────────────────────────────────

// GET /api/police
router.get('/', admin, controller.getAllStations);

// POST /api/police — public registration, waits for admin approval
router.post(
  '/',
  notInDemo,
  validator.validateCreateStation,
  validator.handleValidationErrors,
  controller.createStation
);

// GET /api/police/:id
router.get(
  '/:id',
  responder,
  validator.validateStationId,
  validator.handleValidationErrors,
  own,
  controller.getStationById
);

// PUT /api/police/:id
router.put(
  '/:id',
  responder,
  validator.validateStationId,
  validator.validateUpdateStation,
  validator.handleValidationErrors,
  own,
  notInDemo,
  controller.updateStation
);

// PATCH /api/police/:id/status
router.patch(
  '/:id/status',
  admin,
  validator.validateStationId,
  validator.handleValidationErrors,
  controller.toggleStationStatus
);

// DELETE /api/police/:id
router.delete(
  '/:id',
  admin,
  notInDemo,
  validator.validateStationId,
  validator.handleValidationErrors,
  controller.deleteStation
);

module.exports = router;
