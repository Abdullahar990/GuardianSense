const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const repository = require('./admin.repository');
const env = require('../../config/env');
const { keepDemoLogin } = require('../../middleware/auth');

const JWT_EXPIRY = '24h';
// Compared when there is no account, so an unknown email takes as long as a wrong password.
const DUMMY_HASH = bcrypt.hashSync('no-such-account', 10);

// ─── Auth ─────────────────────────────────────────────────────────────────────

const loginAdmin = async (email, password) => {
  const admin = await repository.findAdminByEmail(email);
  const isMatch = await bcrypt.compare(password, admin?.password_hash || DUMMY_HASH);
  if (!admin || !isMatch) {
    return { success: false, status: 401, message: 'Invalid email or password' };
  }

  const token = jwt.sign(
    { role: 'admin', id: admin.admin_id, email: admin.email },
    env.jwtSecret,
    { algorithm: 'HS256', expiresIn: JWT_EXPIRY }
  );

  return {
    success: true,
    data: {
      admin: {
        admin_id: admin.admin_id,
        name: admin.name,
        email: admin.email,
        phone: admin.phone,
      },
      token,
    },
  };
};

// ─── Dashboard ────────────────────────────────────────────────────────────────

const getDashboardStats = async () => {
  return await repository.getDashboardStats();
};

// ─── Hospitals ────────────────────────────────────────────────────────────────

const getAllHospitals = async () => {
  return await repository.findAllHospitals();
};

const getHospitalById = async (id) => {
  const hospital = await repository.findHospitalById(id);
  if (!hospital) {
    return { success: false, status: 404, message: 'Hospital not found' };
  }
  return { success: true, data: hospital };
};

const toggleHospitalStatus = async (id) => {
  const current = await repository.findHospitalById(id);
  if (!current) {
    return { success: false, status: 404, message: 'Hospital not found' };
  }
  keepDemoLogin(id, current);
  return { success: true, data: await repository.toggleHospitalStatus(id) };
};

// ─── Police Stations ──────────────────────────────────────────────────────────

const getAllPoliceStations = async () => {
  return await repository.findAllPoliceStations();
};

const getPoliceStationById = async (id) => {
  const station = await repository.findPoliceStationById(id);
  if (!station) {
    return { success: false, status: 404, message: 'Police station not found' };
  }
  return { success: true, data: station };
};

const togglePoliceStationStatus = async (id) => {
  const current = await repository.findPoliceStationById(id);
  if (!current) {
    return { success: false, status: 404, message: 'Police station not found' };
  }
  keepDemoLogin(id, current);
  return { success: true, data: await repository.togglePoliceStationStatus(id) };
};

// ─── Incidents ────────────────────────────────────────────────────────────────

const getAllIncidents = async (filters) => {
  return await repository.findAllIncidents(filters);
};

const getIncidentById = async (id) => {
  const incident = await repository.findIncidentById(id);
  if (!incident) {
    return { success: false, status: 404, message: 'Incident not found' };
  }
  return { success: true, data: incident };
};

// ─── Users ────────────────────────────────────────────────────────────────────

const getAllUsers = async () => {
  return await repository.findAllUsers();
};

// ─── Reports ──────────────────────────────────────────────────────────────────

const getReportData = async (filters) => {
  return await repository.getReportData(filters);
};

// ─── Activity Log ─────────────────────────────────────────────────────────────

const getActivityLog = async (limit) => {
  return await repository.getActivityLog(limit);
};

module.exports = {
  loginAdmin,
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
