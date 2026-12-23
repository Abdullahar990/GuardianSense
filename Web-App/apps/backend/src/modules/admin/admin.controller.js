const service = require('./admin.service');
const { wrap } = require('../../middleware/errors');

// ─── Auth ─────────────────────────────────────────────────────────────────────

const login = wrap(async (req, res) => {
  const { email, password } = req.body;
  const result = await service.loginAdmin(email, password);

  if (!result.success) {
    return res.status(result.status).json({
      success: false,
      message: result.message,
    });
  }

  res.json({
    success: true,
    message: 'Login successful',
    data: result.data,
  });
});

// ─── Dashboard ────────────────────────────────────────────────────────────────

const getDashboardStats = wrap(async (req, res) => {
  const stats = await service.getDashboardStats();
  res.json({
    success: true,
    message: 'Dashboard stats retrieved',
    data: stats,
  });
});

// ─── Hospitals ────────────────────────────────────────────────────────────────

const getAllHospitals = wrap(async (req, res) => {
  const hospitals = await service.getAllHospitals();
  res.json({
    success: true,
    message: 'Hospitals retrieved',
    data: hospitals,
  });
});

const getHospitalById = wrap(async (req, res) => {
  const result = await service.getHospitalById(parseInt(req.params.id));
  if (!result.success) {
    return res.status(result.status).json({
      success: false,
      message: result.message,
    });
  }
  res.json({
    success: true,
    message: 'Hospital retrieved',
    data: result.data,
  });
});

const toggleHospitalStatus = wrap(async (req, res) => {
  const result = await service.toggleHospitalStatus(parseInt(req.params.id));
  if (!result.success) {
    return res.status(result.status).json({
      success: false,
      message: result.message,
    });
  }
  res.json({
    success: true,
    message: `Hospital ${result.data.is_active ? 'activated' : 'deactivated'} successfully`,
    data: result.data,
  });
});

// ─── Police Stations ──────────────────────────────────────────────────────────

const getAllPoliceStations = wrap(async (req, res) => {
  const stations = await service.getAllPoliceStations();
  res.json({
    success: true,
    message: 'Police stations retrieved',
    data: stations,
  });
});

const getPoliceStationById = wrap(async (req, res) => {
  const result = await service.getPoliceStationById(parseInt(req.params.id));
  if (!result.success) {
    return res.status(result.status).json({
      success: false,
      message: result.message,
    });
  }
  res.json({
    success: true,
    message: 'Police station retrieved',
    data: result.data,
  });
});

const togglePoliceStationStatus = wrap(async (req, res) => {
  const result = await service.togglePoliceStationStatus(parseInt(req.params.id));
  if (!result.success) {
    return res.status(result.status).json({
      success: false,
      message: result.message,
    });
  }
  res.json({
    success: true,
    message: `Police station ${result.data.is_active ? 'activated' : 'deactivated'} successfully`,
    data: result.data,
  });
});

// ─── Incidents ────────────────────────────────────────────────────────────────

const getAllIncidents = wrap(async (req, res) => {
  const { status, from_date, to_date } = req.query;
  const incidents = await service.getAllIncidents({ status, from_date, to_date });
  res.json({
    success: true,
    message: 'Incidents retrieved',
    data: incidents,
  });
});

const getIncidentById = wrap(async (req, res) => {
  const result = await service.getIncidentById(parseInt(req.params.id));
  if (!result.success) {
    return res.status(result.status).json({
      success: false,
      message: result.message,
    });
  }
  res.json({
    success: true,
    message: 'Incident retrieved',
    data: result.data,
  });
});

// ─── Users ────────────────────────────────────────────────────────────────────

const getAllUsers = wrap(async (req, res) => {
  const users = await service.getAllUsers();
  res.json({
    success: true,
    message: 'Users retrieved',
    data: users,
  });
});

// ─── Reports ──────────────────────────────────────────────────────────────────

const getReportData = wrap(async (req, res) => {
  const { from_date, to_date, department } = req.query;
  const report = await service.getReportData({ from_date, to_date, department });
  res.json({
    success: true,
    message: 'Report data retrieved',
    data: report,
  });
});

// ─── Activity Log ─────────────────────────────────────────────────────────────

const getActivityLog = wrap(async (req, res) => {
  const limit = parseInt(req.query.limit) || 50;
  const activities = await service.getActivityLog(limit);
  res.json({
    success: true,
    message: 'Activity log retrieved',
    data: activities,
  });
});

module.exports = {
  login,
  getDashboardStats,
  getAllHospitals,
  getHospitalById,
  toggleHospitalStatus,
  getAllPoliceStations,
  getPoliceStationById,
  togglePoliceStationStatus,
  getAllIncidents,
  getIncidentById,
  getAllUsers,
  getReportData,
  getActivityLog,
};
