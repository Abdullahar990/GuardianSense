const service = require('./admin.service');
const { sendError } = require('../../middleware/errors');

// ─── Auth ─────────────────────────────────────────────────────────────────────

const login = async (req, res) => {
  try {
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
  } catch (err) {
    sendError(res, err);
  }
};

// ─── Dashboard ────────────────────────────────────────────────────────────────

const getDashboardStats = async (req, res) => {
  try {
    const stats = await service.getDashboardStats();
    res.json({
      success: true,
      message: 'Dashboard stats retrieved',
      data: stats,
    });
  } catch (err) {
    sendError(res, err);
  }
};

// ─── Hospitals ────────────────────────────────────────────────────────────────

const getAllHospitals = async (req, res) => {
  try {
    const hospitals = await service.getAllHospitals();
    res.json({
      success: true,
      message: 'Hospitals retrieved',
      data: hospitals,
    });
  } catch (err) {
    sendError(res, err);
  }
};

const getHospitalById = async (req, res) => {
  try {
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
  } catch (err) {
    sendError(res, err);
  }
};

const toggleHospitalStatus = async (req, res) => {
  try {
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
  } catch (err) {
    sendError(res, err);
  }
};

// ─── Police Stations ──────────────────────────────────────────────────────────

const getAllPoliceStations = async (req, res) => {
  try {
    const stations = await service.getAllPoliceStations();
    res.json({
      success: true,
      message: 'Police stations retrieved',
      data: stations,
    });
  } catch (err) {
    sendError(res, err);
  }
};

const getPoliceStationById = async (req, res) => {
  try {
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
  } catch (err) {
    sendError(res, err);
  }
};

const togglePoliceStationStatus = async (req, res) => {
  try {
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
  } catch (err) {
    sendError(res, err);
  }
};

// ─── Incidents ────────────────────────────────────────────────────────────────

const getAllIncidents = async (req, res) => {
  try {
    const { status, from_date, to_date } = req.query;
    const incidents = await service.getAllIncidents({ status, from_date, to_date });
    res.json({
      success: true,
      message: 'Incidents retrieved',
      data: incidents,
    });
  } catch (err) {
    sendError(res, err);
  }
};

const getIncidentById = async (req, res) => {
  try {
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
  } catch (err) {
    sendError(res, err);
  }
};

// ─── Users ────────────────────────────────────────────────────────────────────

const getAllUsers = async (req, res) => {
  try {
    const users = await service.getAllUsers();
    res.json({
      success: true,
      message: 'Users retrieved',
      data: users,
    });
  } catch (err) {
    sendError(res, err);
  }
};

// ─── Reports ──────────────────────────────────────────────────────────────────

const getReportData = async (req, res) => {
  try {
    const { from_date, to_date, department } = req.query;
    const report = await service.getReportData({ from_date, to_date, department });
    res.json({
      success: true,
      message: 'Report data retrieved',
      data: report,
    });
  } catch (err) {
    sendError(res, err);
  }
};

// ─── Activity Log ─────────────────────────────────────────────────────────────

const getActivityLog = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const activities = await service.getActivityLog(limit);
    res.json({
      success: true,
      message: 'Activity log retrieved',
      data: activities,
    });
  } catch (err) {
    sendError(res, err);
  }
};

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
