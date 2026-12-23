const service = require('./police.service');
const { wrap } = require('../../middleware/errors');

const getAllStations = wrap(async (req, res) => {
  const stations = await service.getAllStations();
  res.json({
    success: true,
    message: 'Police stations retrieved successfully',
    data: stations,
  });
});

const getStationById = wrap(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const station = await service.getStationById(id);
  res.json({
    success: true,
    message: 'Police station retrieved successfully',
    data: station,
  });
});

const createStation = wrap(async (req, res) => {
  const station = await service.createStation(req.body);
  res.status(201).json({
    success: true,
    message: 'Registration received. It waits for admin approval.',
    data: station,
  });
});

const updateStation = wrap(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const station = await service.updateStation(id, req.body);
  res.json({
    success: true,
    message: 'Police station updated successfully',
    data: station,
  });
});

const toggleStationStatus = wrap(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const station = await service.toggleStationStatus(id);
  res.json({
    success: true,
    message: 'Police station status toggled successfully',
    data: station,
  });
});

const deleteStation = wrap(async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const station = await service.deleteStation(id);
  res.json({
    success: true,
    message: 'Police station deleted successfully',
    data: station,
  });
});

// ─── Dispatch Endpoints ──────────────────────────────────────────────────────

const getActiveIncidents = wrap(async (req, res) => {
  const incidents = await service.getAllActiveIncidents();
  res.json({
    success: true,
    message: 'Active incidents retrieved successfully',
    data: incidents,
  });
});

const createDispatch = wrap(async (req, res) => {
  const dispatch = await service.createDispatch(req.body);
  res.status(201).json({
    success: true,
    message: 'Dispatch created successfully',
    data: dispatch,
  });
});

const getDispatchForIncident = wrap(async (req, res) => {
  const incidentId = parseInt(req.params.incident_id, 10);
  const dispatch = await service.getDispatchForIncident(incidentId);
  res.json({
    success: true,
    message: 'Dispatch retrieved successfully',
    data: dispatch,
  });
});

const updateDispatchStatus = wrap(async (req, res) => {
  const dispatchId = parseInt(req.params.dispatch_id, 10);
  const { dispatch_status } = req.body;
  const dispatch = await service.updateDispatchStatus(dispatchId, dispatch_status, req.user);
  res.json({
    success: true,
    message: 'Dispatch status updated successfully',
    data: dispatch,
  });
});

const getDispatchesByStation = wrap(async (req, res) => {
  const stationId = parseInt(req.params.station_id, 10);
  const dispatches = await service.getDispatchesByStation(stationId);
  res.json({
    success: true,
    message: 'Police station dispatches retrieved successfully',
    data: dispatches,
  });
});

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
