export const kpiCards = [
  { label: 'Activos registrados', value: '1,284', delta: '+4.2%', status: 'success' },
  { label: 'OTs abiertas', value: '76', delta: '-8.1%', status: 'warning' },
  { label: 'OTs vencidas', value: '12', delta: '+2', status: 'error' },
  { label: 'Disponibilidad', value: '96.4%', delta: '+0.8%', status: 'success' },
];

export const workOrders = [
  {
    id: 'OT-2026-0182',
    asset: 'Monitor multiparámetro MPM-02',
    priority: 'Alta',
    status: 'En progreso',
    due: '02 Feb 2026',
    technician: 'L. Salazar',
  },
  {
    id: 'OT-2026-0174',
    asset: 'Ventilador VNT-07',
    priority: 'Crítica',
    status: 'Pendiente',
    due: '02 Feb 2026',
    technician: 'Equipo biomédico',
  },
  {
    id: 'OT-2026-0168',
    asset: 'Bomba de infusión INF-15',
    priority: 'Media',
    status: 'En revisión',
    due: '03 Feb 2026',
    technician: 'S. Ortiz',
  },
  {
    id: 'OT-2026-0161',
    asset: 'Rayos X portátil RX-01',
    priority: 'Alta',
    status: 'Pendiente',
    due: '04 Feb 2026',
    technician: 'L. Salazar',
  },
];

export const assets = [
  {
    code: 'ACT-000342',
    name: 'Monitor multiparámetro MPM-02',
    location: 'UCI Adultos',
    status: 'Operativo',
    lastService: '20 Ene 2026',
    riskClass: 'III',
    category: 'Activo',
  },
  {
    code: 'ACT-000285',
    name: 'Ventilador VNT-07',
    location: 'UCI Neonatal',
    status: 'En reparación',
    lastService: '10 Ene 2026',
    riskClass: 'III',
    category: 'Activo',
  },
  {
    code: 'ACT-000198',
    name: 'Ecógrafo ECO-03',
    location: 'Imagenología',
    status: 'Operativo',
    lastService: '18 Ene 2026',
    riskClass: 'III',
    category: 'Activo',
  },
  {
    code: 'ACT-000112',
    name: 'Bomba de infusión INF-15',
    location: 'Hospitalización 4A',
    status: 'En observación',
    lastService: '15 Ene 2026',
    riskClass: 'III',
    category: 'Activo',
  },
];

export const deviceCatalog = [
  { name: 'Collar ortopédico', category: 'No invasivo', riskClass: 'I' },
  { name: 'Camas clínicas', category: 'No invasivo', riskClass: 'I' },
  { name: 'Estetoscopios', category: 'No invasivo', riskClass: 'I' },
  { name: 'Guantes quirúrgicos', category: 'Invasivo', riskClass: 'II' },
  { name: 'Prótesis dentales removibles', category: 'Invasivo', riskClass: 'II' },
  { name: 'Equipos de diálisis', category: 'Activo', riskClass: 'III' },
  { name: 'Oxímetros de pulso', category: 'Activo', riskClass: 'III' },
  { name: 'Ventiladores respiratorios', category: 'Activo', riskClass: 'III' },
  { name: 'Sistemas de ultrasonido', category: 'Activo', riskClass: 'III' },
  { name: 'Reactivos VIH/Hepatitis', category: 'IVD', riskClass: 'III' },
  { name: 'Marcapasos cardíacos', category: 'Activo', riskClass: 'IV' },
  { name: 'Prótesis de cadera', category: 'Invasivo', riskClass: 'IV' },
  { name: 'Catéteres intravasculares', category: 'Invasivo', riskClass: 'IV' },
];

export const spareParts = [
  {
    sku: 'REP-742',
    name: 'Sensor de presión',
    stock: 12,
    min: 8,
    location: 'Almacén Norte',
  },
  {
    sku: 'REP-531',
    name: 'Batería 12V',
    stock: 4,
    min: 6,
    location: 'Almacén Central',
  },
  {
    sku: 'REP-410',
    name: 'Filtro HEPA',
    stock: 18,
    min: 10,
    location: 'Almacén Norte',
  },
  {
    sku: 'REP-215',
    name: 'Cable ECG',
    stock: 26,
    min: 15,
    location: 'Almacén Sur',
  },
];

export const performance = [
  { label: 'Preventivas cumplidas', value: 82 },
  { label: 'Correctivas resueltas', value: 68 },
  { label: 'Tiempo medio respuesta', value: 74 },
  { label: 'Satisfacción clínica', value: 91 },
];

export const alerts = [
  {
    title: 'Stock crítico: batería 12V',
    description: 'El stock está por debajo del mínimo (4/6).',
    type: 'error',
  },
  {
    title: 'OT vencida en UCI Neonatal',
    description: 'Revisión del ventilador VNT-07 venció hoy.',
    type: 'warning',
  },
  {
    title: 'Nuevo activo registrado',
    description: 'Se añadió el ecógrafo ECO-09 a Inventario.',
    type: 'info',
  },
];

export const clinicalEntries = [
  {
    id: 'CE-001',
    patientId: 101,
    shift: 'MORNING',
    entryType: 'MEDICAL',
    notes: 'Paciente estable, ajustes en analgesia y control de signos vitales.',
    createdAt: '2026-02-02T08:15:00.000Z',
    author: 'Dra. Camila Méndez',
  },
  {
    id: 'CE-002',
    patientId: 101,
    shift: 'AFTERNOON',
    entryType: 'NURSING',
    notes: 'Control de balance hídrico y curación de heridas sin incidentes.',
    createdAt: '2026-02-02T16:30:00.000Z',
    author: 'Enf. Sofía Ortiz',
  },
  {
    id: 'CE-003',
    patientId: 102,
    shift: 'NIGHT',
    entryType: 'LAB',
    notes: 'Resultados de gases arteriales dentro de rango esperado.',
    createdAt: '2026-02-02T23:05:00.000Z',
    author: 'Laboratorio Central',
  },
];

export const personalAutorizado = [
  {
    id: 1,
    ci: 'V-12345678',
    nombreCompleto: 'Dra. Ana Paredes',
    email: 'ana.paredes@hospital.local',
    rolAutorizado: 'MEDICO',
    departamento: 'Medicina Interna',
    especialidad: 'Medicina Interna',
    estado: 'ACTIVO',
    registrado: true,
  },
  {
    id: 2,
    ci: 'V-87654321',
    nombreCompleto: 'Ing. Luis Salazar',
    email: 'luis.salazar@hospital.local',
    rolAutorizado: 'ADMIN',
    departamento: 'Operaciones',
    especialidad: null,
    estado: 'ACTIVO',
    registrado: false,
  },
];

export const pacientesHospital = [
  {
    id: 101,
    nroHistoria: 'HC-2026-120',
    apellidosNombres: 'Lucía García',
    ci: 'V-11223344',
    sexo: 'F',
    estadoRegistro: 'PERMANENTE',
    tipoPaciente: 'PNA',
  },
  {
    id: 102,
    nroHistoria: 'HC-2026-121',
    apellidosNombres: 'Jorge Pérez',
    ci: 'V-22334455',
    sexo: 'M',
    estadoRegistro: 'PERMANENTE',
    tipoPaciente: 'AFILIADO',
  },
];

export const admisiones = [
  {
    id: 9001,
    pacienteId: 101,
    tipo: 'HOSPITALIZACION',
    servicio: 'MEDICINA_INTERNA',
    fechaAdmision: '2026-02-02',
    estado: 'ACTIVA',
    habitacion: 'A-201',
    cama: '02',
  },
];

export const encuentrosHospital = [
  {
    id: 5001,
    pacienteId: 101,
    tipo: 'HOSPITALIZACION',
    fecha: '2026-02-02',
    motivoConsulta: 'Control postoperatorio',
  },
];

export const citasHospital = [
  {
    id: 3001,
    pacienteId: 102,
    especialidad: 'Cardiología',
    fechaCita: '2026-02-03',
    estado: 'PROGRAMADA',
  },
];

export const interconsultasHospital = [
  {
    id: 7001,
    pacienteId: 101,
    especialidadOrigen: 'Medicina Interna',
    especialidadDestino: 'Neurología',
    prioridad: 'NORMAL',
    estado: 'PENDIENTE',
  },
];
