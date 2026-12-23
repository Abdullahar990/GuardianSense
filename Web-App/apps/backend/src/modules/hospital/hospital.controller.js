const service = require('./hospital.service');
const { sendError } = require('../../middleware/errors');

// ─── Hospital CRUD ────────────────────────────────────────────────────────────

const getAllHospitals = async (req, res) => {
  try {
    const hospitals = await service.getAllHospitals();
    res.json({ success: true, message: 'Hospitals retrieved successfully', data: hospitals });
  } catch (err) {
    sendError(res, err);
  }
};

const getHospitalById = async (req, res) => {
  try {
    const hospital = await service.getHospitalById(parseInt(req.params.id, 10));
    res.json({ success: true, message: 'Hospital retrieved successfully', data: hospital });
  } catch (err) {
    sendError(res, err);
  }
};

const createHospital = async (req, res) => {
  try {
    const hospital = await service.createHospital(req.body);
    res.status(201).json({ success: true, message: 'Registration received. It waits for admin approval.', data: hospital });
  } catch (err) {
    sendError(res, err);
  }
};

const updateHospital = async (req, res) => {
  try {
    const hospital = await service.updateHospital(parseInt(req.params.id, 10), req.body);
    res.json({ success: true, message: 'Hospital updated successfully', data: hospital });
  } catch (err) {
    sendError(res, err);
  }
};

const toggleStatus = async (req, res) => {
  try {
    const hospital = await service.toggleHospitalStatus(parseInt(req.params.id, 10));
    res.json({ success: true, message: `Hospital ${hospital.is_active ? 'activated' : 'deactivated'} successfully`, data: hospital });
  } catch (err) {
    sendError(res, err);
  }
};

const deleteHospital = async (req, res) => {
  try {
    const hospital = await service.deleteHospital(parseInt(req.params.id, 10));
    res.json({ success: true, message: 'Hospital deleted (deactivated) successfully', data: hospital });
  } catch (err) {
    sendError(res, err);
  }
};

// ─── Active Incidents ───────────────────────────────────────────────────────

const getActiveIncidents = async (req, res) => {
  try {
    const incidents = await service.getAllActiveIncidents();
    res.json({ success: true, message: 'Active incidents retrieved successfully', data: incidents });
  } catch (err) {
    sendError(res, err);
  }
};

// ─── Dispatch ─────────────────────────────────────────────────────────────────

const createDispatch = async (req, res) => {
  try {
    const dispatch = await service.createDispatch(req.body);
    res.status(201).json({ success: true, message: 'Hospital dispatched successfully', data: dispatch });
  } catch (err) {
    sendError(res, err);
  }
};

const getDispatchForIncident = async (req, res) => {
  try {
    const dispatches = await service.getDispatchForIncident(parseInt(req.params.incident_id, 10));
    res.json({ success: true, message: 'Dispatch info retrieved successfully', data: dispatches });
  } catch (err) {
    sendError(res, err);
  }
};

const updateDispatchStatus = async (req, res) => {
  try {
    const dispatch = await service.updateDispatchStatus(parseInt(req.params.dispatch_id, 10), req.body.dispatch_status, req.user);
    res.json({ success: true, message: `Dispatch status updated to '${dispatch.dispatch_status}'`, data: dispatch });
  } catch (err) {
    sendError(res, err);
  }
};

const getDispatchesByHospital = async (req, res) => {
  try {
    const dispatches = await service.getDispatchesByHospital(parseInt(req.params.hospital_id, 10));
    res.json({ success: true, message: 'Hospital dispatches retrieved successfully', data: dispatches });
  } catch (err) {
    sendError(res, err);
  }
};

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
