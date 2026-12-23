const supabase = require('../../config/db');

// Columns safe to return in API responses (excludes password_hash)
const SAFE_HOSPITAL_COLUMNS = 'hospital_id, hospital_name, address, city, phone, email, bed_capacity, is_active';

// ─── Hospital CRUD ────────────────────────────────────────────────────────────

const findAllActive = async () => {
  const { data, error } = await supabase
    .from('hospitals')
    .select(SAFE_HOSPITAL_COLUMNS)
    .eq('is_active', true)
    .order('hospital_id', { ascending: true });

  if (error) throw error;
  return data;
};

const findById = async (id) => {
  const { data, error } = await supabase
    .from('hospitals')
    .select(SAFE_HOSPITAL_COLUMNS)
    .eq('hospital_id', id)
    .single();

  if (error && error.code === 'PGRST116') return null; // No rows found
  if (error) throw error;
  return data;
};

const create = async ({ hospital_name, address, city, phone, email, bed_capacity, password_hash }) => {
  const { data, error } = await supabase
    .from('hospitals')
    .insert({ hospital_name, address, city, phone, email, bed_capacity, is_active: false, password_hash })
    .select(SAFE_HOSPITAL_COLUMNS)
    .single();

  if (error) throw error;
  return data;
};

const update = async (id, { hospital_name, address, city, phone, email, bed_capacity }) => {
  const { data, error } = await supabase
    .from('hospitals')
    .update({ hospital_name, address, city, phone, email, bed_capacity })
    .eq('hospital_id', id)
    .select(SAFE_HOSPITAL_COLUMNS)
    .single();

  if (error && error.code === 'PGRST116') return null;
  if (error) throw error;
  return data;
};

const toggleStatus = async (id) => {
  // First get the current status
  const hospital = await findById(id);
  if (!hospital) return null;

  const { data, error } = await supabase
    .from('hospitals')
    .update({ is_active: !hospital.is_active })
    .eq('hospital_id', id)
    .select(SAFE_HOSPITAL_COLUMNS)
    .single();

  if (error) throw error;
  return data;
};

const softDelete = async (id) => {
  const { data, error } = await supabase
    .from('hospitals')
    .update({ is_active: false })
    .eq('hospital_id', id)
    .select(SAFE_HOSPITAL_COLUMNS)
    .single();

  if (error && error.code === 'PGRST116') return null;
  if (error) throw error;
  return data;
};

// ─── Incident Queries ─────────────────────────────────────────────────────────

const findAllActiveIncidents = async () => {
  const { data, error } = await supabase
    .from('incidents')
    .select('*, incident_dispatch(responder_type)')
    .eq('is_active', true)
    .order('detected_at', { ascending: false });

  if (error) throw error;
  // `taken` says only that a responder of this kind holds the incident, never which one.
  return data.map(({ incident_dispatch, ...incident }) => ({
    ...incident,
    taken: !!incident_dispatch?.some((d) => d.responder_type === 'Hospital'),
  }));
};

const findIncidentById = async (incidentId) => {
  const { data, error } = await supabase
    .from('incidents')
    .select('*')
    .eq('incident_id', incidentId)
    .single();

  if (error && error.code === 'PGRST116') return null;
  if (error) throw error;
  return data;
};

// ─── Dispatch Queries ─────────────────────────────────────────────────────────

const findHospitalDispatchForIncident = async (incidentId) => {
  const { data, error } = await supabase
    .from('incident_dispatch')
    .select('*')
    .eq('incident_id', incidentId)
    .eq('responder_type', 'Hospital')
    .maybeSingle();

  if (error) throw error;
  return data;
};

const createDispatch = async (incidentId, hospitalId) => {
  const { data, error } = await supabase
    .from('incident_dispatch')
    .insert({
      incident_id: incidentId,
      responder_type: 'Hospital',
      hospital_id: hospitalId,
      station_id: null,
      dispatch_status: 'Pending',
    })
    .select()
    .single();

  if (error) throw error;
  return data;
};

const findDispatchById = async (dispatchId) => {
  const { data, error } = await supabase
    .from('incident_dispatch')
    .select('*')
    .eq('dispatch_id', dispatchId)
    .single();

  if (error && error.code === 'PGRST116') return null;
  if (error) throw error;
  return data;
};

const updateDispatchStatus = async (dispatchId, status) => {
  const { data, error } = await supabase
    .from('incident_dispatch')
    .update({ dispatch_status: status })
    .eq('dispatch_id', dispatchId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

const resolveIncident = async (incidentId) => {
  const { data: open, error: openError } = await supabase
    .from('incident_dispatch')
    .select('dispatch_id')
    .eq('incident_id', incidentId)
    .neq('dispatch_status', 'Resolved');
  if (openError) throw openError;
  if (open.length) return;

  const { error } = await supabase
    .from('incidents')
    .update({ is_active: false, resolved_at: new Date().toISOString() })
    .eq('incident_id', incidentId);

  if (error) throw error;
};

const findDispatchesByHospitalId = async (hospitalId) => {
  const { data, error } = await supabase
    .from('incident_dispatch')
    .select('*, incidents(latitude, longitude, detected_at, is_active)')
    .eq('hospital_id', hospitalId)
    .eq('responder_type', 'Hospital')
    .order('dispatched_at', { ascending: false });

  if (error) throw error;
  return data;
};

const findDispatchesForIncident = async (incidentId) => {
  const { data, error } = await supabase
    .from('incident_dispatch')
    .select('*, hospitals(hospital_name, phone)')
    .eq('incident_id', incidentId)
    .eq('responder_type', 'Hospital');

  if (error) throw error;
  return data;
};

module.exports = {
  findAllActive,
  findById,
  create,
  update,
  toggleStatus,
  softDelete,
  findAllActiveIncidents,
  findIncidentById,
  findHospitalDispatchForIncident,
  createDispatch,
  findDispatchById,
  updateDispatchStatus,
  resolveIncident,
  findDispatchesByHospitalId,
  findDispatchesForIncident,
};
