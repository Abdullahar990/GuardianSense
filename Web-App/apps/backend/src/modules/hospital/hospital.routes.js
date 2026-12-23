const express = require('express');
const router = express.Router();
const controller = require('./hospital.controller');
const validator = require('./hospital.validator');
const { requireRole, ownOnly, notInDemo } = require('../../middleware/auth');

const responder = requireRole('hospital', 'admin');
const admin = requireRole('admin');
const own = ownOnly((req) => req.params.id);

// ─── Hospital Management ──────────────────────────────────────────────────────

// POST /api/hospitals/dispatch must come BEFORE /:id to avoid treating "dispatch" as an :id
router.post('/dispatch', responder, validator.validateCreateDispatch, validator.handleValidation, ownOnly((req) => req.body.hospital_id), controller.createDispatch);

// GET /api/hospitals/dispatch/:incident_id
router.get('/dispatch/:incident_id', responder, validator.validateIncidentId, validator.handleValidation, controller.getDispatchForIncident);

// PATCH /api/hospitals/dispatch/:dispatch_id/status (ownership is checked against the dispatch row)
router.patch('/dispatch/:dispatch_id/status', responder, validator.validateUpdateDispatchStatus, validator.handleValidation, controller.updateDispatchStatus);

// GET /api/hospitals/incidents/active — all active incidents (for hospital dispatch view)
router.get('/incidents/active', responder, controller.getActiveIncidents);

// GET /api/hospitals
router.get('/', admin, controller.getAllHospitals);

// POST /api/hospitals — public registration, waits for admin approval
router.post('/', notInDemo, validator.validateCreateHospital, validator.handleValidation, controller.createHospital);

// GET /api/hospitals/:hospital_id/dispatches — MUST come BEFORE /:id
router.get('/:hospital_id/dispatches', responder, validator.validateHospitalIdParam, validator.handleValidation, ownOnly((req) => req.params.hospital_id), controller.getDispatchesByHospital);

// PATCH /api/hospitals/:id/status — MUST come BEFORE /:id
router.patch('/:id/status', admin, validator.validateHospitalId, validator.handleValidation, controller.toggleStatus);

// GET /api/hospitals/:id
router.get('/:id', responder, validator.validateHospitalId, validator.handleValidation, own, controller.getHospitalById);

// PUT /api/hospitals/:id
router.put('/:id', responder, validator.validateUpdateHospital, validator.handleValidation, own, notInDemo, controller.updateHospital);

// DELETE /api/hospitals/:id
router.delete('/:id', admin, notInDemo, validator.validateHospitalId, validator.handleValidation, controller.deleteHospital);

module.exports = router;
