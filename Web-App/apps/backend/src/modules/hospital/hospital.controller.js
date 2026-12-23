const service = require('./hospital.service');
const { wrap } = require('../../middleware/errors');

// ─── Hospital CRUD ────────────────────────────────────────────────────────────

const getAllHospitals = wrap(async (req, res) => {
  const hospitals = await service.getAllHospitals();
  res.json({ success: true, message: 'Hospitals retrieved successfully', data: hospitals });
});

const getHospitalById = wrap(async (req, res) => {
  const hospital = await service.getHospitalById(parseInt(req.params.id, 10));
  res.json({ success: true, message: 'Hospital retrieved successfully', data: hospital });
});

const createHospital = wrap(async (req, res) => {
  const hospital = await service.createHospital(req.body);
  res.status(201).json({ success: true, message: 'Registration received. It waits for admin approval.', data: hospital });
});

const updateHospital = wrap(async (req, res) => {
  const hospital = await service.updateHospital(parseInt(req.params.id, 10), req.body);
  res.json({ success: true, message: 'Hospital updated successfully', data: hospital });
});

const toggleStatus = wrap(async (req, res) => {
  const hospital = await service.toggleHospitalStatus(parseInt(req.params.id, 10));
  res.json({ success: true, message: `Hospital ${hospital.is_active ? 'activated' : 'deactivated'} successfully`, data: hospital });
});

const deleteHospital = wrap(async (req, res) => {
  const hospital = await service.deleteHospital(parseInt(req.params.id, 10));
  res.json({ success: true, message: 'Hospital deleted (deactivated) successfully', data: hospital });
});

// ─── Active Incidents ───────────────────────────────────────────────────────

const getActiveIncidents = wrap(async (req, res) => {
  const incidents = await service.getAllActiveIncidents();
  res.json({ success: true, message: 'Active incidents retrieved successfully', data: incidents });
});

// ─── Dispatch ─────────────────────────────────────────────────────────────────

const createDispatch = wrap(async (req, res) => {
  const dispatch = await service.createDispatch(req.body);
  res.status(201).json({ success: true, message: 'Hospital dispatched successfully', data: dispatch });
});

const getDispatchForIncident = wrap(async (req, res) => {
  const dispatches = await service.getDispatchForIncident(parseInt(req.params.incident_id, 10));
  res.json({ success: true, message: 'Dispatch info retrieved successfully', data: dispatches });
});

const updateDispatchStatus = wrap(async (req, res) => {
  const dispatch = await service.updateDispatchStatus(parseInt(req.params.dispatch_id, 10), req.body.dispatch_status, req.user);
  res.json({ success: true, message: `Dispatch status updated to '${dispatch.dispatch_status}'`, data: dispatch });
});

const getDispatchesByHospital = wrap(async (req, res) => {
  const dispatches = await service.getDispatchesByHospital(parseInt(req.params.hospital_id, 10));
  res.json({ success: true, message: 'Hospital dispatches retrieved successfully', data: dispatches });
});

module.exports = {
  getAllHospitals,
  getHospitalById,
  createHospital,
  updateHospital,
  toggleStatus,
  deleteHospital,
  getActiveIncidents,
  createDispatch,
  getDispatchForIncident,
  updateDispatchStatus,
  getDispatchesByHospital,
};
