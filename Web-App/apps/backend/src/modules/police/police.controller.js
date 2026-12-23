const service = require('./police.service');
const { sendError } = require('../../middleware/errors');

const getAllStations = async (req, res) => {
  try {
    const stations = await service.getAllStations();
    res.json({
      success: true,
      message: 'Police stations retrieved successfully',
      data: stations,
    });
  } catch (error) {
    sendError(res, error);
  }
};

const getStationById = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const station = await service.getStationById(id);
    res.json({
      success: true,
      message: 'Police station retrieved successfully',
      data: station,
    });
  } catch (error) {
    sendError(res, error);
  }
};

const createStation = async (req, res) => {
  try {
    const station = await service.createStation(req.body);
    res.status(201).json({
      success: true,
      message: 'Registration received. It waits for admin approval.',
      data: station,
    });
  } catch (error) {
    sendError(res, error);
  }
};

const updateStation = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const station = await service.updateStation(id, req.body);
    res.json({
      success: true,
      message: 'Police station updated successfully',
      data: station,
    });
  } catch (error) {
    sendError(res, error);
  }
};

const toggleStationStatus = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const station = await service.toggleStationStatus(id);
    res.json({
      success: true,
      message: 'Police station status toggled successfully',
      data: station,
    });
  } catch (error) {
    sendError(res, error);
  }
};

const deleteStation = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const station = await service.deleteStation(id);
    res.json({
      success: true,
      message: 'Police station deleted successfully',
      data: station,
    });
  } catch (error) {
    sendError(res, error);
  }
};

// ─── Dispatch Endpoints ──────────────────────────────────────────────────────

const getActiveIncidents = async (req, res) => {
  try {
    const incidents = await service.getAllActiveIncidents();
    res.json({
      success: true,
      message: 'Active incidents retrieved successfully',
      data: incidents,
    });
  } catch (error) {
    sendError(res, error);
  }
};

const createDispatch = async (req, res) => {
  try {
    const dispatch = await service.createDispatch(req.body);
    res.status(201).json({
      success: true,
      message: 'Dispatch created successfully',
      data: dispatch,
    });
  } catch (error) {
    sendError(res, error);
  }
};

const getDispatchForIncident = async (req, res) => {
  try {
    const incidentId = parseInt(req.params.incident_id, 10);
    const dispatch = await service.getDispatchForIncident(incidentId);
    res.json({
      success: true,
      message: 'Dispatch retrieved successfully',
      data: dispatch,
    });
  } catch (error) {
    sendError(res, error);
  }
};

const updateDispatchStatus = async (req, res) => {
  try {
    const dispatchId = parseInt(req.params.dispatch_id, 10);
    const { dispatch_status } = req.body;
    const dispatch = await service.updateDispatchStatus(dispatchId, dispatch_status, req.user);
    res.json({
      success: true,
      message: 'Dispatch status updated successfully',
      data: dispatch,
    });
  } catch (error) {
    sendError(res, error);
  }
};

const getDispatchesByStation = async (req, res) => {
  try {
    const stationId = parseInt(req.params.station_id, 10);
    const dispatches = await service.getDispatchesByStation(stationId);
    res.json({
      success: true,
      message: 'Police station dispatches retrieved successfully',
      data: dispatches,
    });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = {
  getAllStations,
  getStationById,
  createStation,
  updateStation,
  toggleStationStatus,
  deleteStation,
  getActiveIncidents,
  createDispatch,
  getDispatchForIncident,
  updateDispatchStatus,
  getDispatchesByStation,
};
