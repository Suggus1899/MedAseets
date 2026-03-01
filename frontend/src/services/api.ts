import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const api = axios.create({
  baseURL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('medassets.token');
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export type LoginResponse = {
  accessToken: string;
  user: {
    id: string;
    email: string;
    firstName?: string | null;
    lastName?: string | null;
    role: string;
  };
};

export const loginRequest = async (email: string, password: string) => {
  const response = await api.post<LoginResponse>('/auth/login', { email, password });
  return response.data;
};

export type DeviceCatalogItem = {
  id: string;
  name: string;
  category: 'NON_INVASIVE' | 'INVASIVE' | 'ACTIVE' | 'IVD';
  riskClass: 'CLASS_I' | 'CLASS_II' | 'CLASS_III' | 'CLASS_IV';
  notes?: string | null;
};

export type AssetItem = {
  id: string;
  code: string;
  name: string;
  location: string;
  status: string;
  lastMaintenanceDate?: string | null;
  riskClass?: 'CLASS_I' | 'CLASS_II' | 'CLASS_III' | 'CLASS_IV' | null;
  category?: 'NON_INVASIVE' | 'INVASIVE' | 'ACTIVE' | 'IVD' | null;
};

export type CreateAssetPayload = {
  code: string;
  name: string;
  model: string;
  manufacturer: string;
  serialNumber: string;
  acquisitionDate: string;
  warrantyExpiry?: string;
  location: string;
  department: string;
  status?: string;
  riskClass?: string;
  category?: string;
  catalogId?: string;
  maintenanceFrequencyDays?: number;
  lastMaintenanceDate?: string;
  nextMaintenanceDate?: string;
  observations?: string;
};

export type WorkOrderItem = {
  id: string;
  code: string;
  title: string;
  status: string;
  priority: string;
  scheduledDate: string;
  asset?: { name: string } | null;
  assignedTo?: { firstName: string; lastName: string } | null;
};

export type CreateWorkOrderPayload = {
  code: string;
  type: string;
  status?: string;
  priority?: string;
  title: string;
  description: string;
  scheduledDate: string;
  startedAt?: string;
  completedAt?: string;
  observations?: string;
  assetId: string;
  assignedToId?: string;
};

export type SparePartItem = {
  id: string;
  code: string;
  name: string;
  stockQuantity: number;
  minStockLevel: number;
  location?: string | null;
  status: string;
};

export type CreateSparePartPayload = {
  code: string;
  name: string;
  description?: string;
  manufacturer?: string;
  stockQuantity?: number;
  minStockLevel?: number;
  status?: string;
  unitPrice?: number;
  location?: string;
};

export type CreateSparePartMovementPayload = {
  type: 'IN' | 'OUT';
  quantity: number;
  reason: string;
  reference?: string;
  performedBy: string;
};

export type UserItem = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  isActive: boolean;
};

export type CreateUserPayload = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: string;
  isActive?: boolean;
};

export type UpdateUserPayload = Partial<CreateUserPayload>;

export type ClinicalEntryItem = {
  id: string;
  shift: 'MORNING' | 'AFTERNOON' | 'NIGHT';
  entryType: 'MEDICAL' | 'NURSING' | 'LAB' | 'ORDER' | 'TREATMENT' | 'OTHER';
  notes: string;
  createdAt: string;
  author?: { firstName: string; lastName: string } | null;
};

export type PersonalAutorizadoItem = {
  id: number;
  ci: string;
  nombreCompleto: string;
  email?: string | null;
  rolAutorizado: string;
  departamento?: string | null;
  especialidad?: string | null;
  estado: string;
  registrado: boolean;
};

export type PacienteHospitalItem = {
  id: number;
  nroHistoria: string;
  apellidosNombres: string;
  ci: string;
  sexo?: string | null;
  estadoRegistro: string;
  tipoPaciente: string;
};

export type CreatePacientePayload = {
  nroHistoria: string;
  apellidosNombres: string;
  ci: string;
  fechaNacimiento?: string;
  sexo?: string;
  nacionalidad?: string;
  direccion?: string;
  telefono?: string;
  telefonoEmergencia?: string;
  lugarNacimiento?: string;
  religion?: string;
  estado?: string;
  tipoPaciente?: string;
  estadoRegistro?: string;
};

export type AdmisionItem = {
  id: number;
  pacienteId: number;
  tipo?: string | null;
  servicio?: string | null;
  fechaAdmision: string;
  estado: string;
  habitacion?: string | null;
  cama?: string | null;
};

export type EncuentroItem = {
  id: number;
  pacienteId: number;
  tipo: string;
  fecha: string;
  motivoConsulta?: string | null;
};

export type CitaItem = {
  id: number;
  pacienteId: number;
  especialidad: string;
  fechaCita: string;
  estado: string;
  horaCita?: string | null;
  motivo?: string | null;
  notas?: string | null;
  paciente?: { id: number; nroHistoria: string; apellidosNombres: string; ci: string } | null;
  medico?: { id: number; nombre: string; email?: string | null } | null;
};

export type InterconsultaItem = {
  id: number;
  pacienteId: number;
  especialidadOrigen: string;
  especialidadDestino: string;
  prioridad: string;
  estado: string;
  medicoSolicitanteId?: number | null;
  medicoDestinoId?: number | null;
  motivoInterconsulta?: string | null;
};

export type EspecialidadMedicaItem = {
  id: string;
  nombre: string;
  codigo: string;
  departamento: string;
  descripcion: string;
  icono?: string | null;
  color?: string | null;
  vistaDashboard: {
    metricas: string[];
    acciones: string[];
  };
};

export async function fetchAssets() {
  const { data } = await api.get<AssetItem[]>('/assets');
  return data;
}

export async function createAsset(payload: CreateAssetPayload) {
  const { data } = await api.post<AssetItem>('/assets', payload);
  return data;
}

export async function updateAsset(id: string, payload: Partial<CreateAssetPayload>) {
  const { data } = await api.patch<AssetItem>(`/assets/${id}`, payload);
  return data;
}

export async function fetchDeviceCatalog() {
  const { data } = await api.get<DeviceCatalogItem[]>('/device-catalog');
  return data;
}

export async function fetchWorkOrders() {
  const { data } = await api.get<WorkOrderItem[]>('/work-orders');
  return data;
}

export async function createWorkOrder(payload: CreateWorkOrderPayload) {
  const { data } = await api.post<WorkOrderItem>('/work-orders', payload);
  return data;
}

export async function updateWorkOrder(id: string, payload: Partial<CreateWorkOrderPayload>) {
  const { data } = await api.patch<WorkOrderItem>(`/work-orders/${id}`, payload);
  return data;
}

export async function fetchSpareParts() {
  const { data } = await api.get<SparePartItem[]>('/spare-parts');
  return data;
}

export async function createSparePart(payload: CreateSparePartPayload) {
  const { data } = await api.post<SparePartItem>('/spare-parts', payload);
  return data;
}

export async function addSparePartMovement(id: string, payload: CreateSparePartMovementPayload) {
  const { data } = await api.post(`/spare-parts/${id}/movements`, payload);
  return data;
}

export async function fetchUsers() {
  const { data } = await api.get<UserItem[]>('/users');
  return data;
}

export async function createUser(payload: CreateUserPayload) {
  const { data } = await api.post<UserItem>('/users', payload);
  return data;
}

export async function updateUser(id: string, payload: UpdateUserPayload) {
  const { data } = await api.patch<UserItem>(`/users/${id}`, payload);
  return data;
}

export async function fetchPacientes() {
  const { data } = await api.get<PacienteHospitalItem[]>('/pacientes');
  return data;
}

export async function createPaciente(payload: CreatePacientePayload) {
  const { data } = await api.post<PacienteHospitalItem>('/pacientes', payload);
  return data;
}

export async function fetchClinicalRecords(pacienteId: number) {
  const { data } = await api.get<ClinicalEntryItem[]>(`/pacientes/${pacienteId}/records`);
  return data;
}

export async function createClinicalEntry(
  pacienteId: number,
  payload: Omit<ClinicalEntryItem, 'id' | 'createdAt' | 'author'>,
) {
  const { data } = await api.post<ClinicalEntryItem>(`/pacientes/${pacienteId}/records`, payload);
  return data;
}

export async function fetchPersonalAutorizado() {
  const { data } = await api.get<PersonalAutorizadoItem[]>('/personal-autorizado');
  return data;
}

export async function fetchPacientesHospital() {
  const { data } = await api.get<PacienteHospitalItem[]>('/pacientes');
  return data;
}

export async function fetchAdmisiones() {
  const { data } = await api.get<AdmisionItem[]>('/admisiones');
  return data;
}

export async function fetchEncuentros() {
  const { data } = await api.get<EncuentroItem[]>('/encuentros');
  return data;
}

export async function fetchCitas() {
  const { data } = await api.get<CitaItem[]>('/citas');
  return data;
}

export async function fetchCitasProximas(dias?: number, especialidad?: string) {
  const { data } = await api.get<CitaItem[]>('/citas/lista/proximas', {
    params: {
      dias: dias || undefined,
      especialidad: especialidad || undefined,
    },
  });
  return data;
}

export async function fetchCitasPorPaciente(pacienteId: number, estado?: string) {
  const { data } = await api.get<CitaItem[]>(`/citas/paciente/${pacienteId}`, {
    params: { estado: estado || undefined },
  });
  return data;
}

export async function fetchCitasPorMedico(medicoId: number, estado?: string, fecha?: string) {
  const { data } = await api.get<CitaItem[]>(`/citas/medico/${medicoId}`, {
    params: { estado: estado || undefined, fecha: fecha || undefined },
  });
  return data;
}

export async function fetchCitasEspecialidades() {
  const { data } = await api.get<string[]>('/citas/especialidades');
  return data;
}

export async function fetchCitasHoyMedico(medicoId: number) {
  const { data } = await api.get<{ data: CitaItem[]; count: number; fecha: string }>(
    `/citas/medico/${medicoId}/hoy`,
  );
  return data;
}

export async function iniciarCita(citaId: number) {
  const { data } = await api.patch<CitaItem>(`/citas/${citaId}/iniciar`);
  return data;
}

export async function completarCita(citaId: number, notas?: string) {
  const { data } = await api.patch<CitaItem>(`/citas/${citaId}/completar`, {
    notas,
  });
  return data;
}

export async function cancelarCita(citaId: number, motivo?: string) {
  const { data } = await api.patch<CitaItem>(`/citas/${citaId}/cancelar`, {
    motivo,
  });
  return data;
}

export async function fetchInterconsultas() {
  const { data } = await api.get<InterconsultaItem[]>('/interconsultas');
  return data;
}

export async function fetchInterconsultasPendientes(especialidad: string) {
  const { data } = await api.get<InterconsultaItem[]>(`/interconsultas/pendientes/${especialidad}`);
  return data;
}

export async function fetchInterconsultasEspecialidades() {
  const { data } = await api.get<string[]>('/interconsultas/especialidades');
  return data;
}

export async function fetchEspecialidades() {
  const { data } = await api.get<EspecialidadMedicaItem[]>('/especialidades');
  return data;
}
