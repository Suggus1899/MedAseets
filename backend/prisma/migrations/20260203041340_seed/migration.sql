-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'BIOMEDICAL_MANAGER', 'TECHNICIAN', 'PROVIDER');

-- CreateEnum
CREATE TYPE "RiskClass" AS ENUM ('CLASS_I', 'CLASS_II', 'CLASS_III', 'CLASS_IV');

-- CreateEnum
CREATE TYPE "DeviceCategory" AS ENUM ('NON_INVASIVE', 'INVASIVE', 'ACTIVE', 'IVD');

-- CreateEnum
CREATE TYPE "ClinicalShift" AS ENUM ('MORNING', 'AFTERNOON', 'NIGHT');

-- CreateEnum
CREATE TYPE "ClinicalEntryType" AS ENUM ('MEDICAL', 'NURSING', 'LAB', 'ORDER', 'TREATMENT', 'OTHER');

-- CreateEnum
CREATE TYPE "AssetStatus" AS ENUM ('OPERATIONAL', 'MAINTENANCE', 'OUT_OF_SERVICE', 'DECOMMISSIONED');

-- CreateEnum
CREATE TYPE "WorkOrderType" AS ENUM ('PREVENTIVE', 'CORRECTIVE');

-- CreateEnum
CREATE TYPE "WorkOrderStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "WorkOrderPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

-- CreateEnum
CREATE TYPE "SparePartStatus" AS ENUM ('IN_STOCK', 'LOW_STOCK', 'OUT_OF_STOCK');

-- CreateEnum
CREATE TYPE "MovementType" AS ENUM ('IN', 'OUT');

-- CreateEnum
CREATE TYPE "AuditAction" AS ENUM ('CREATE', 'UPDATE', 'DELETE');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'TECHNICIAN',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "usuarioId" INTEGER,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "assets" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "manufacturer" TEXT NOT NULL,
    "serialNumber" TEXT NOT NULL,
    "acquisitionDate" TIMESTAMP(3) NOT NULL,
    "warrantyExpiry" TIMESTAMP(3),
    "location" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "status" "AssetStatus" NOT NULL DEFAULT 'OPERATIONAL',
    "riskClass" "RiskClass",
    "category" "DeviceCategory",
    "catalogId" TEXT,
    "maintenanceFrequencyDays" INTEGER,
    "lastMaintenanceDate" TIMESTAMP(3),
    "nextMaintenanceDate" TIMESTAMP(3),
    "observations" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "medical_device_catalog" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "DeviceCategory" NOT NULL,
    "riskClass" "RiskClass" NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "medical_device_catalog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "work_orders" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "type" "WorkOrderType" NOT NULL,
    "status" "WorkOrderStatus" NOT NULL DEFAULT 'PENDING',
    "priority" "WorkOrderPriority" NOT NULL DEFAULT 'MEDIUM',
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "scheduledDate" TIMESTAMP(3) NOT NULL,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "observations" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "assetId" TEXT NOT NULL,
    "assignedToId" TEXT,

    CONSTRAINT "work_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "work_order_checklist_items" (
    "id" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "isCompleted" BOOLEAN NOT NULL DEFAULT false,
    "order" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "workOrderId" TEXT NOT NULL,

    CONSTRAINT "work_order_checklist_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "spare_parts" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "manufacturer" TEXT,
    "stockQuantity" INTEGER NOT NULL DEFAULT 0,
    "minStockLevel" INTEGER NOT NULL DEFAULT 0,
    "status" "SparePartStatus" NOT NULL DEFAULT 'IN_STOCK',
    "unitPrice" DECIMAL(10,2),
    "location" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "spare_parts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "spare_part_movements" (
    "id" TEXT NOT NULL,
    "type" "MovementType" NOT NULL,
    "quantity" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "reference" TEXT,
    "performedBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sparePartId" TEXT NOT NULL,

    CONSTRAINT "spare_part_movements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "work_order_spare_parts" (
    "id" TEXT NOT NULL,
    "quantityUsed" INTEGER NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "workOrderId" TEXT NOT NULL,
    "sparePartId" TEXT NOT NULL,

    CONSTRAINT "work_order_spare_parts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "asset_documents" (
    "id" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "fileType" TEXT NOT NULL,
    "description" TEXT,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "assetId" TEXT NOT NULL,

    CONSTRAINT "asset_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "work_order_documents" (
    "id" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "fileType" TEXT NOT NULL,
    "description" TEXT,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "workOrderId" TEXT NOT NULL,

    CONSTRAINT "work_order_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "action" "AuditAction" NOT NULL,
    "changes" JSONB,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "clinical_record_entries" (
    "id" TEXT NOT NULL,
    "shift" "ClinicalShift" NOT NULL,
    "entryType" "ClinicalEntryType" NOT NULL,
    "notes" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "patientId" INTEGER NOT NULL,
    "authorId" TEXT,

    CONSTRAINT "clinical_record_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "personal_autorizado" (
    "id" SERIAL NOT NULL,
    "ci" VARCHAR(50) NOT NULL,
    "nombreCompleto" VARCHAR(200) NOT NULL,
    "email" VARCHAR(200),
    "rolAutorizado" VARCHAR(50) NOT NULL,
    "departamento" VARCHAR(100),
    "especialidad" VARCHAR(100),
    "cargo" VARCHAR(100),
    "estado" VARCHAR(50) NOT NULL DEFAULT 'ACTIVO',
    "fechaIngreso" DATE NOT NULL,
    "fechaVencimiento" DATE,
    "motivoBaja" TEXT,
    "autorizadoPor" VARCHAR(200),
    "registrado" BOOLEAN NOT NULL DEFAULT false,
    "fechaRegistro" TIMESTAMPTZ,
    "usuarioId" INTEGER,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "personal_autorizado_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pacientes" (
    "id" SERIAL NOT NULL,
    "nroHistoria" VARCHAR(50) NOT NULL,
    "apellidosNombres" VARCHAR(200) NOT NULL,
    "ci" VARCHAR(50) NOT NULL,
    "fechaNacimiento" DATE,
    "sexo" VARCHAR(3),
    "nacionalidad" VARCHAR(100),
    "direccion" VARCHAR(300),
    "telefono" VARCHAR(50),
    "telefonoEmergencia" VARCHAR(50),
    "lugarNacimiento" VARCHAR(200),
    "religion" VARCHAR(100),
    "estado" VARCHAR(100),
    "tipoPaciente" VARCHAR(50) NOT NULL DEFAULT 'PNA',
    "estadoRegistro" VARCHAR(50) NOT NULL DEFAULT 'PERMANENTE',
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "pacientes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "personal_militar" (
    "id" SERIAL NOT NULL,
    "pacienteId" INTEGER NOT NULL,
    "grado" VARCHAR(50),
    "componente" VARCHAR(100),
    "unidad" VARCHAR(200),
    "estadoMilitar" VARCHAR(50),

    CONSTRAINT "personal_militar_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "afiliados" (
    "id" SERIAL NOT NULL,
    "pacienteId" INTEGER NOT NULL,
    "nroCarnet" VARCHAR(100),
    "parentesco" VARCHAR(100),
    "titularNombre" VARCHAR(200),
    "titularCi" VARCHAR(50),
    "titularGrado" VARCHAR(50),
    "titularComponente" VARCHAR(100),
    "fechaAfiliacion" DATE,
    "vigente" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "afiliados_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "usuarios" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(200) NOT NULL,
    "email" VARCHAR(200) NOT NULL,
    "password" VARCHAR(255) NOT NULL,
    "ci" VARCHAR(50),
    "cargo" VARCHAR(100),
    "especialidad" VARCHAR(100),
    "role" VARCHAR(50),
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "especialidades_medicas" (
    "id" VARCHAR(100) NOT NULL,
    "nombre" VARCHAR(200) NOT NULL,
    "codigo" VARCHAR(20) NOT NULL,
    "departamento" VARCHAR(200) NOT NULL,
    "descripcion" TEXT NOT NULL,
    "icono" VARCHAR(100),
    "color" VARCHAR(20),
    "vistaDashboard" JSONB NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "especialidades_medicas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "usuario_especialidades" (
    "id" SERIAL NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "especialidadId" VARCHAR(100) NOT NULL,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usuario_especialidades_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admisiones" (
    "id" SERIAL NOT NULL,
    "pacienteId" INTEGER NOT NULL,
    "tipo" VARCHAR(50),
    "servicio" VARCHAR(100),
    "diagnosticoIngreso" TEXT,
    "fechaAdmision" DATE NOT NULL,
    "horaAdmision" VARCHAR(8),
    "fechaAlta" DATE,
    "horaAlta" VARCHAR(8),
    "formaIngreso" VARCHAR(20),
    "habitacion" VARCHAR(50),
    "cama" VARCHAR(50),
    "estado" VARCHAR(50) NOT NULL DEFAULT 'ACTIVA',
    "tipoAlta" VARCHAR(50),
    "firmaFacultativo" VARCHAR(200),
    "observaciones" TEXT,
    "createdById" INTEGER,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "admisiones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "estancia_hospitalaria" (
    "id" SERIAL NOT NULL,
    "admisionId" INTEGER NOT NULL,
    "fechaAlta" DATE,
    "diasHosp" INTEGER,
    "diagnosticoIngresoId" INTEGER,
    "diagnosticoEgresoId" INTEGER,
    "notas" TEXT,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "estancia_hospitalaria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "diagnosticos" (
    "id" SERIAL NOT NULL,
    "codigoCie" VARCHAR(20),
    "descripcion" VARCHAR(500) NOT NULL,
    "tipo" VARCHAR(20),
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "diagnosticos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "encuentros" (
    "id" SERIAL NOT NULL,
    "pacienteId" INTEGER NOT NULL,
    "admisionId" INTEGER,
    "tipo" VARCHAR(30) NOT NULL,
    "fecha" DATE NOT NULL,
    "hora" VARCHAR(8),
    "motivoConsulta" VARCHAR(1000),
    "enfermedadActual" TEXT,
    "procedencia" VARCHAR(200),
    "nroCama" VARCHAR(50),
    "examenFisico" JSONB,
    "createdById" INTEGER,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "encuentros_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "examen_regional" (
    "id" SERIAL NOT NULL,
    "encuentroId" INTEGER NOT NULL,
    "piel" TEXT,
    "cabeza" TEXT,
    "cuello" TEXT,
    "torax" TEXT,
    "pulmones" TEXT,
    "corazon" TEXT,
    "abdomen" TEXT,
    "anoRecto" TEXT,
    "genitales" TEXT,

    CONSTRAINT "examen_regional_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "antecedentes" (
    "id" SERIAL NOT NULL,
    "pacienteId" INTEGER NOT NULL,
    "tipo" VARCHAR(20) NOT NULL,
    "descripcion" TEXT NOT NULL,
    "registradoEn" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "antecedentes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "impresiones_diagnosticas" (
    "id" SERIAL NOT NULL,
    "encuentroId" INTEGER NOT NULL,
    "codigoCie" VARCHAR(100),
    "descripcion" TEXT,
    "clase" VARCHAR(20) NOT NULL DEFAULT 'PRESUNTIVO',
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "impresiones_diagnosticas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_log" (
    "id" SERIAL NOT NULL,
    "tabla" VARCHAR(100) NOT NULL,
    "registroId" INTEGER,
    "usuarioId" INTEGER,
    "accion" VARCHAR(50) NOT NULL,
    "detalle" JSONB,
    "creadoEn" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_log_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "citas" (
    "id" SERIAL NOT NULL,
    "pacienteId" INTEGER NOT NULL,
    "medicoId" INTEGER,
    "fechaCita" DATE NOT NULL,
    "horaCita" VARCHAR(8),
    "especialidad" VARCHAR(100) NOT NULL,
    "motivo" VARCHAR(500),
    "estado" VARCHAR(50) NOT NULL DEFAULT 'PROGRAMADA',
    "notas" TEXT,
    "recordatorioEnviado" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "citas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "formato_emergencia" (
    "id" SERIAL NOT NULL,
    "admisionId" INTEGER NOT NULL,
    "motivoConsulta" TEXT,
    "enfermedadActual" TEXT,
    "antecedentesPersonales" TEXT,
    "antecedentesFamiliares" TEXT,
    "habitosPsicobiologicos" TEXT,
    "fechaExamen" DATE,
    "horaExamen" TIME,
    "peso" DECIMAL(5,2),
    "talla" DECIMAL(5,2),
    "fc" INTEGER,
    "fr" INTEGER,
    "temperatura" DECIMAL(4,2),
    "taSistolica" INTEGER,
    "taDiastolica" INTEGER,
    "examenGeneral" TEXT,
    "piel" TEXT,
    "cabeza" TEXT,
    "cuello" TEXT,
    "torax" TEXT,
    "pulmones" TEXT,
    "cardiovascular" TEXT,
    "abdomen" TEXT,
    "genital" TEXT,
    "anoRecto" TEXT,
    "neurologico" TEXT,
    "impresionDx" TEXT,
    "requiereHospitalizacion" BOOLEAN NOT NULL DEFAULT false,
    "observaciones" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "formato_emergencia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "formatos_hospitalizacion" (
    "id" SERIAL NOT NULL,
    "admisionId" INTEGER NOT NULL,
    "pacienteId" INTEGER NOT NULL,
    "fechaCreacion" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ultimaActualizacion" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "formatos_hospitalizacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "signos_vitales_hosp" (
    "id" SERIAL NOT NULL,
    "formatoHospId" INTEGER NOT NULL,
    "medicoId" INTEGER NOT NULL,
    "hora" TIME NOT NULL,
    "taSistolica" INTEGER,
    "taDiastolica" INTEGER,
    "tam" DECIMAL(5,2),
    "fc" INTEGER,
    "fr" INTEGER,
    "temperatura" DECIMAL(4,2),
    "spo2" INTEGER,
    "observacion" TEXT,
    "registradoPor" INTEGER,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "signos_vitales_hosp_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "horarios_medicos" (
    "id" SERIAL NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "especialidad" VARCHAR(100) NOT NULL,
    "diaSemana" INTEGER NOT NULL,
    "horaInicio" VARCHAR(8) NOT NULL,
    "horaFin" VARCHAR(8) NOT NULL,
    "capacidadPorDia" INTEGER NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "horarios_medicos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "laboratorios" (
    "id" SERIAL NOT NULL,
    "formatoHospId" INTEGER NOT NULL,
    "fecha" DATE NOT NULL,
    "hora" TIME,
    "hgb" DECIMAL(5,2),
    "hct" DECIMAL(5,2),
    "vcm" DECIMAL(5,2),
    "chcm" DECIMAL(5,2),
    "leucocitos" DECIMAL(10,2),
    "neutrofilos" DECIMAL(5,2),
    "linfocitos" DECIMAL(5,2),
    "eosinofilos" DECIMAL(5,2),
    "plaquetas" DECIMAL(10,2),
    "pt" DECIMAL(5,2),
    "ptt" DECIMAL(5,2),
    "inr" DECIMAL(4,2),
    "fibrinogeno" DECIMAL(7,2),
    "vsg" DECIMAL(5,2),
    "pcr" DECIMAL(7,2),
    "glicemia" DECIMAL(7,2),
    "urea" DECIMAL(7,2),
    "creatinina" DECIMAL(5,2),
    "amilasa" DECIMAL(7,2),
    "lipasa" DECIMAL(7,2),
    "tgo" DECIMAL(7,2),
    "tgp" DECIMAL(7,2),
    "troponina" DECIMAL(7,4),
    "fosfatasa_alcalina" DECIMAL(7,2),
    "bilirrubina_total" DECIMAL(5,2),
    "bilirrubina_directa" DECIMAL(5,2),
    "bilirrubina_indirecta" DECIMAL(5,2),
    "acido_urico" DECIMAL(5,2),
    "proteinas_totales" DECIMAL(5,2),
    "albumina" DECIMAL(5,2),
    "globulina" DECIMAL(5,2),
    "ldh" DECIMAL(7,2),
    "colesterol" DECIMAL(7,2),
    "trigliceridos" DECIMAL(7,2),
    "sodio" DECIMAL(5,2),
    "potasio" DECIMAL(4,2),
    "cloro" DECIMAL(5,2),
    "ferritina" DECIMAL(7,2),
    "dimero_d" DECIMAL(7,2),
    "ck" DECIMAL(7,2),
    "ckmb" DECIMAL(7,2),
    "observaciones" TEXT,
    "registradoPor" INTEGER,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "laboratorios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "estudios_especiales" (
    "id" SERIAL NOT NULL,
    "formatoHospId" INTEGER NOT NULL,
    "fecha" DATE NOT NULL,
    "hora" TIME,
    "tipoEstudio" VARCHAR(100) NOT NULL,
    "descripcion" TEXT NOT NULL,
    "resultado" TEXT,
    "archivoUrl" VARCHAR(500),
    "registradoPor" INTEGER,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "estudios_especiales_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "electrocardiogramas" (
    "id" SERIAL NOT NULL,
    "formatoHospId" INTEGER NOT NULL,
    "fecha" DATE NOT NULL,
    "hora" TIME,
    "interpretacion" TEXT,
    "ritmo" VARCHAR(100),
    "frecuencia" INTEGER,
    "hallazgos" TEXT,
    "archivoUrl" VARCHAR(500),
    "registradoPor" INTEGER,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "electrocardiogramas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "antecedentes_detallados" (
    "id" SERIAL NOT NULL,
    "formatoHospId" INTEGER NOT NULL,
    "patologiaBase" TEXT,
    "alergiaMedicamentos" TEXT,
    "antecedentesQx" TEXT,
    "transfusionesSanguineas" TEXT,
    "traumatismos" TEXT,
    "hospitalizacionesRecientes" TEXT,
    "madre" TEXT,
    "padre" TEXT,
    "hermanos" TEXT,
    "hermanasCantidad" INTEGER,
    "hermanosCantidad" INTEGER,
    "hijasCantidad" INTEGER,
    "hijosCantidad" INTEGER,
    "cafeinicos" TEXT,
    "tabaquicos" TEXT,
    "ipa" DECIMAL(5,2),
    "alcoholicos" TEXT,
    "drogas" TEXT,
    "adiccionMedicamentos" TEXT,
    "viajesRecientes" TEXT,
    "residenciaZona" VARCHAR(200),
    "viviendaTipo" VARCHAR(100),
    "viviendaSalas" INTEGER,
    "viviendaCocina" BOOLEAN,
    "viviendaComedor" BOOLEAN,
    "viviendaBanos" INTEGER,
    "viviendaCuartos" INTEGER,
    "viviendaPersonasCant" INTEGER,
    "servicioElectricidad" BOOLEAN,
    "servicioAguasBlancas" BOOLEAN,
    "servicioAguasResiduales" BOOLEAN,
    "servicioGasDomestico" BOOLEAN,
    "servicioAseoUrbano" BOOLEAN,
    "contactoAnimales" TEXT,
    "vectores" TEXT,
    "contactoTB" BOOLEAN,
    "privadosLibertad" BOOLEAN,
    "pacienteCovid" BOOLEAN,
    "tosedoresCronicos" BOOLEAN,
    "parejasSexuales" VARCHAR(100),
    "otrosEpidemiologicos" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "antecedentes_detallados_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "examen_funcional" (
    "id" SERIAL NOT NULL,
    "formatoHospId" INTEGER NOT NULL,
    "general" TEXT,
    "piel" TEXT,
    "cabeza" TEXT,
    "ojos" TEXT,
    "oidos" TEXT,
    "nariz" TEXT,
    "boca" TEXT,
    "garganta" TEXT,
    "respiratorio" TEXT,
    "cardiovascular" TEXT,
    "genitourinario" TEXT,
    "gastrointestinal" TEXT,
    "nervioso" TEXT,
    "oma" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "examen_funcional_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "examen_fisico_completo" (
    "id" SERIAL NOT NULL,
    "formatoHospId" INTEGER NOT NULL,
    "fecha" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "hora" TIME,
    "taSistolica" INTEGER,
    "taDiastolica" INTEGER,
    "fc" INTEGER,
    "fr" INTEGER,
    "temperatura" DECIMAL(4,2),
    "spo2" INTEGER,
    "peso" DECIMAL(5,2),
    "talla" DECIMAL(5,2),
    "piel" TEXT,
    "cabeza" TEXT,
    "ojos" TEXT,
    "oidos" TEXT,
    "boca" TEXT,
    "cuello" TEXT,
    "cp" TEXT,
    "abdomen" TEXT,
    "genitales" TEXT,
    "extremidades" TEXT,
    "neurologico" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "examen_fisico_completo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "resumen_ingreso" (
    "id" SERIAL NOT NULL,
    "formatoHospId" INTEGER NOT NULL,
    "fecha" DATE NOT NULL,
    "hora" TIME,
    "motivoConsulta" TEXT,
    "enfermedadActual" TEXT,
    "antecedentesResumen" TEXT,
    "examenFisicoResumen" TEXT,
    "impresionDxInicial" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "resumen_ingreso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ordenes_medicas" (
    "id" SERIAL NOT NULL,
    "formatoHospId" INTEGER NOT NULL,
    "fecha" DATE NOT NULL,
    "hora" TIME NOT NULL,
    "tipoOrden" VARCHAR(50) NOT NULL,
    "descripcion" TEXT NOT NULL,
    "indicaciones" TEXT,
    "estado" VARCHAR(50) NOT NULL DEFAULT 'PENDIENTE',
    "fechaCumplimiento" TIMESTAMP(3),
    "archivoUrl" VARCHAR(500),
    "ordenadoPor" INTEGER,
    "cumplidaPor" INTEGER,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "ordenes_medicas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evoluciones_medicas" (
    "id" SERIAL NOT NULL,
    "formatoHospId" INTEGER NOT NULL,
    "fecha" DATE NOT NULL,
    "hora" TIME NOT NULL,
    "cama" VARCHAR(50),
    "diasHospitalizacion" INTEGER,
    "impresionDx" TEXT,
    "subjetivo" TEXT,
    "objetivo" TEXT,
    "taSistolica" INTEGER,
    "taDiastolica" INTEGER,
    "fc" INTEGER,
    "fr" INTEGER,
    "spo2" INTEGER,
    "temperatura" DECIMAL(4,2),
    "piel" TEXT,
    "cp" TEXT,
    "abdomen" TEXT,
    "extremidades" TEXT,
    "neurologico" TEXT,
    "notas" TEXT,
    "evolucionadoPor" INTEGER,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "evoluciones_medicas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "interconsultas" (
    "id" SERIAL NOT NULL,
    "pacienteId" INTEGER NOT NULL,
    "admisionId" INTEGER,
    "medicoSolicitanteId" INTEGER NOT NULL,
    "especialidadOrigen" VARCHAR(100) NOT NULL,
    "especialidadDestino" VARCHAR(100) NOT NULL,
    "medicoDestinoId" INTEGER,
    "motivoInterconsulta" TEXT NOT NULL,
    "resumenClinico" TEXT,
    "preguntaEspecifica" TEXT,
    "diagnosticoPresuntivo" TEXT,
    "prioridad" VARCHAR(20) NOT NULL DEFAULT 'NORMAL',
    "estado" VARCHAR(30) NOT NULL DEFAULT 'PENDIENTE',
    "respuestaInterconsulta" TEXT,
    "recomendaciones" TEXT,
    "fechaRespuesta" TIMESTAMPTZ,
    "fechaSolicitud" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaAceptacion" TIMESTAMPTZ,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "interconsultas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_usuarioId_key" ON "users"("usuarioId");

-- CreateIndex
CREATE UNIQUE INDEX "assets_code_key" ON "assets"("code");

-- CreateIndex
CREATE UNIQUE INDEX "assets_serialNumber_key" ON "assets"("serialNumber");

-- CreateIndex
CREATE UNIQUE INDEX "medical_device_catalog_name_key" ON "medical_device_catalog"("name");

-- CreateIndex
CREATE UNIQUE INDEX "work_orders_code_key" ON "work_orders"("code");

-- CreateIndex
CREATE UNIQUE INDEX "spare_parts_code_key" ON "spare_parts"("code");

-- CreateIndex
CREATE UNIQUE INDEX "personal_autorizado_ci_key" ON "personal_autorizado"("ci");

-- CreateIndex
CREATE UNIQUE INDEX "personal_autorizado_usuarioId_key" ON "personal_autorizado"("usuarioId");

-- CreateIndex
CREATE INDEX "personal_autorizado_ci_idx" ON "personal_autorizado"("ci");

-- CreateIndex
CREATE INDEX "personal_autorizado_estado_idx" ON "personal_autorizado"("estado");

-- CreateIndex
CREATE INDEX "personal_autorizado_rolAutorizado_idx" ON "personal_autorizado"("rolAutorizado");

-- CreateIndex
CREATE INDEX "personal_autorizado_registrado_idx" ON "personal_autorizado"("registrado");

-- CreateIndex
CREATE UNIQUE INDEX "pacientes_nroHistoria_key" ON "pacientes"("nroHistoria");

-- CreateIndex
CREATE UNIQUE INDEX "pacientes_ci_key" ON "pacientes"("ci");

-- CreateIndex
CREATE INDEX "pacientes_ci_idx" ON "pacientes"("ci");

-- CreateIndex
CREATE INDEX "pacientes_nroHistoria_idx" ON "pacientes"("nroHistoria");

-- CreateIndex
CREATE INDEX "pacientes_estadoRegistro_idx" ON "pacientes"("estadoRegistro");

-- CreateIndex
CREATE INDEX "pacientes_tipoPaciente_idx" ON "pacientes"("tipoPaciente");

-- CreateIndex
CREATE UNIQUE INDEX "personal_militar_pacienteId_key" ON "personal_militar"("pacienteId");

-- CreateIndex
CREATE UNIQUE INDEX "afiliados_pacienteId_key" ON "afiliados"("pacienteId");

-- CreateIndex
CREATE INDEX "afiliados_titularCi_idx" ON "afiliados"("titularCi");

-- CreateIndex
CREATE INDEX "afiliados_nroCarnet_idx" ON "afiliados"("nroCarnet");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_ci_key" ON "usuarios"("ci");

-- CreateIndex
CREATE INDEX "usuarios_email_idx" ON "usuarios"("email");

-- CreateIndex
CREATE INDEX "usuarios_ci_idx" ON "usuarios"("ci");

-- CreateIndex
CREATE INDEX "usuarios_especialidad_idx" ON "usuarios"("especialidad");

-- CreateIndex
CREATE INDEX "especialidades_medicas_codigo_idx" ON "especialidades_medicas"("codigo");

-- CreateIndex
CREATE INDEX "especialidades_medicas_departamento_idx" ON "especialidades_medicas"("departamento");

-- CreateIndex
CREATE INDEX "usuario_especialidades_usuarioId_idx" ON "usuario_especialidades"("usuarioId");

-- CreateIndex
CREATE INDEX "usuario_especialidades_especialidadId_idx" ON "usuario_especialidades"("especialidadId");

-- CreateIndex
CREATE UNIQUE INDEX "usuario_especialidades_usuarioId_especialidadId_key" ON "usuario_especialidades"("usuarioId", "especialidadId");

-- CreateIndex
CREATE INDEX "admisiones_pacienteId_idx" ON "admisiones"("pacienteId");

-- CreateIndex
CREATE INDEX "admisiones_fechaAdmision_idx" ON "admisiones"("fechaAdmision");

-- CreateIndex
CREATE INDEX "admisiones_tipo_idx" ON "admisiones"("tipo");

-- CreateIndex
CREATE INDEX "admisiones_estado_idx" ON "admisiones"("estado");

-- CreateIndex
CREATE INDEX "admisiones_servicio_idx" ON "admisiones"("servicio");

-- CreateIndex
CREATE UNIQUE INDEX "estancia_hospitalaria_admisionId_key" ON "estancia_hospitalaria"("admisionId");

-- CreateIndex
CREATE INDEX "diagnosticos_codigoCie_idx" ON "diagnosticos"("codigoCie");

-- CreateIndex
CREATE INDEX "encuentros_pacienteId_fecha_idx" ON "encuentros"("pacienteId", "fecha");

-- CreateIndex
CREATE UNIQUE INDEX "examen_regional_encuentroId_key" ON "examen_regional"("encuentroId");

-- CreateIndex
CREATE INDEX "antecedentes_pacienteId_idx" ON "antecedentes"("pacienteId");

-- CreateIndex
CREATE INDEX "impresiones_diagnosticas_codigoCie_idx" ON "impresiones_diagnosticas"("codigoCie");

-- CreateIndex
CREATE INDEX "impresiones_diagnosticas_encuentroId_idx" ON "impresiones_diagnosticas"("encuentroId");

-- CreateIndex
CREATE INDEX "audit_log_tabla_idx" ON "audit_log"("tabla");

-- CreateIndex
CREATE INDEX "audit_log_usuarioId_idx" ON "audit_log"("usuarioId");

-- CreateIndex
CREATE INDEX "citas_pacienteId_idx" ON "citas"("pacienteId");

-- CreateIndex
CREATE INDEX "citas_fechaCita_idx" ON "citas"("fechaCita");

-- CreateIndex
CREATE INDEX "citas_estado_idx" ON "citas"("estado");

-- CreateIndex
CREATE UNIQUE INDEX "formato_emergencia_admisionId_key" ON "formato_emergencia"("admisionId");

-- CreateIndex
CREATE INDEX "formato_emergencia_admisionId_idx" ON "formato_emergencia"("admisionId");

-- CreateIndex
CREATE INDEX "formato_emergencia_fechaExamen_idx" ON "formato_emergencia"("fechaExamen");

-- CreateIndex
CREATE UNIQUE INDEX "formatos_hospitalizacion_admisionId_key" ON "formatos_hospitalizacion"("admisionId");

-- CreateIndex
CREATE INDEX "formatos_hospitalizacion_admisionId_idx" ON "formatos_hospitalizacion"("admisionId");

-- CreateIndex
CREATE INDEX "formatos_hospitalizacion_pacienteId_idx" ON "formatos_hospitalizacion"("pacienteId");

-- CreateIndex
CREATE INDEX "signos_vitales_hosp_formatoHospId_idx" ON "signos_vitales_hosp"("formatoHospId");

-- CreateIndex
CREATE INDEX "horarios_medicos_usuarioId_idx" ON "horarios_medicos"("usuarioId");

-- CreateIndex
CREATE INDEX "horarios_medicos_especialidad_idx" ON "horarios_medicos"("especialidad");

-- CreateIndex
CREATE INDEX "horarios_medicos_diaSemana_idx" ON "horarios_medicos"("diaSemana");

-- CreateIndex
CREATE UNIQUE INDEX "horarios_medicos_usuarioId_especialidad_diaSemana_key" ON "horarios_medicos"("usuarioId", "especialidad", "diaSemana");

-- CreateIndex
CREATE INDEX "laboratorios_formatoHospId_idx" ON "laboratorios"("formatoHospId");

-- CreateIndex
CREATE INDEX "laboratorios_fecha_idx" ON "laboratorios"("fecha");

-- CreateIndex
CREATE INDEX "estudios_especiales_formatoHospId_idx" ON "estudios_especiales"("formatoHospId");

-- CreateIndex
CREATE INDEX "estudios_especiales_fecha_idx" ON "estudios_especiales"("fecha");

-- CreateIndex
CREATE INDEX "estudios_especiales_tipoEstudio_idx" ON "estudios_especiales"("tipoEstudio");

-- CreateIndex
CREATE INDEX "electrocardiogramas_formatoHospId_idx" ON "electrocardiogramas"("formatoHospId");

-- CreateIndex
CREATE INDEX "electrocardiogramas_fecha_idx" ON "electrocardiogramas"("fecha");

-- CreateIndex
CREATE UNIQUE INDEX "antecedentes_detallados_formatoHospId_key" ON "antecedentes_detallados"("formatoHospId");

-- CreateIndex
CREATE INDEX "antecedentes_detallados_formatoHospId_idx" ON "antecedentes_detallados"("formatoHospId");

-- CreateIndex
CREATE UNIQUE INDEX "examen_funcional_formatoHospId_key" ON "examen_funcional"("formatoHospId");

-- CreateIndex
CREATE INDEX "examen_funcional_formatoHospId_idx" ON "examen_funcional"("formatoHospId");

-- CreateIndex
CREATE UNIQUE INDEX "examen_fisico_completo_formatoHospId_key" ON "examen_fisico_completo"("formatoHospId");

-- CreateIndex
CREATE INDEX "examen_fisico_completo_formatoHospId_idx" ON "examen_fisico_completo"("formatoHospId");

-- CreateIndex
CREATE UNIQUE INDEX "resumen_ingreso_formatoHospId_key" ON "resumen_ingreso"("formatoHospId");

-- CreateIndex
CREATE INDEX "resumen_ingreso_formatoHospId_idx" ON "resumen_ingreso"("formatoHospId");

-- CreateIndex
CREATE INDEX "ordenes_medicas_formatoHospId_idx" ON "ordenes_medicas"("formatoHospId");

-- CreateIndex
CREATE INDEX "ordenes_medicas_fecha_idx" ON "ordenes_medicas"("fecha");

-- CreateIndex
CREATE INDEX "ordenes_medicas_estado_idx" ON "ordenes_medicas"("estado");

-- CreateIndex
CREATE INDEX "ordenes_medicas_tipoOrden_idx" ON "ordenes_medicas"("tipoOrden");

-- CreateIndex
CREATE INDEX "evoluciones_medicas_formatoHospId_idx" ON "evoluciones_medicas"("formatoHospId");

-- CreateIndex
CREATE INDEX "evoluciones_medicas_fecha_idx" ON "evoluciones_medicas"("fecha");

-- CreateIndex
CREATE INDEX "interconsultas_pacienteId_idx" ON "interconsultas"("pacienteId");

-- CreateIndex
CREATE INDEX "interconsultas_medicoSolicitanteId_idx" ON "interconsultas"("medicoSolicitanteId");

-- CreateIndex
CREATE INDEX "interconsultas_medicoDestinoId_idx" ON "interconsultas"("medicoDestinoId");

-- CreateIndex
CREATE INDEX "interconsultas_especialidadDestino_idx" ON "interconsultas"("especialidadDestino");

-- CreateIndex
CREATE INDEX "interconsultas_estado_idx" ON "interconsultas"("estado");

-- CreateIndex
CREATE INDEX "interconsultas_prioridad_idx" ON "interconsultas"("prioridad");

-- CreateIndex
CREATE INDEX "interconsultas_fechaSolicitud_idx" ON "interconsultas"("fechaSolicitud");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assets" ADD CONSTRAINT "assets_catalogId_fkey" FOREIGN KEY ("catalogId") REFERENCES "medical_device_catalog"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "work_orders" ADD CONSTRAINT "work_orders_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "assets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "work_orders" ADD CONSTRAINT "work_orders_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "work_order_checklist_items" ADD CONSTRAINT "work_order_checklist_items_workOrderId_fkey" FOREIGN KEY ("workOrderId") REFERENCES "work_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "spare_part_movements" ADD CONSTRAINT "spare_part_movements_sparePartId_fkey" FOREIGN KEY ("sparePartId") REFERENCES "spare_parts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "work_order_spare_parts" ADD CONSTRAINT "work_order_spare_parts_workOrderId_fkey" FOREIGN KEY ("workOrderId") REFERENCES "work_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "work_order_spare_parts" ADD CONSTRAINT "work_order_spare_parts_sparePartId_fkey" FOREIGN KEY ("sparePartId") REFERENCES "spare_parts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asset_documents" ADD CONSTRAINT "asset_documents_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "assets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "work_order_documents" ADD CONSTRAINT "work_order_documents_workOrderId_fkey" FOREIGN KEY ("workOrderId") REFERENCES "work_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clinical_record_entries" ADD CONSTRAINT "clinical_record_entries_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "pacientes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clinical_record_entries" ADD CONSTRAINT "clinical_record_entries_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "personal_autorizado" ADD CONSTRAINT "personal_autorizado_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "personal_militar" ADD CONSTRAINT "personal_militar_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "pacientes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "afiliados" ADD CONSTRAINT "afiliados_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "pacientes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usuario_especialidades" ADD CONSTRAINT "usuario_especialidades_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usuario_especialidades" ADD CONSTRAINT "usuario_especialidades_especialidadId_fkey" FOREIGN KEY ("especialidadId") REFERENCES "especialidades_medicas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admisiones" ADD CONSTRAINT "admisiones_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "pacientes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "admisiones" ADD CONSTRAINT "admisiones_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "estancia_hospitalaria" ADD CONSTRAINT "estancia_hospitalaria_admisionId_fkey" FOREIGN KEY ("admisionId") REFERENCES "admisiones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "estancia_hospitalaria" ADD CONSTRAINT "estancia_hospitalaria_diagnosticoIngresoId_fkey" FOREIGN KEY ("diagnosticoIngresoId") REFERENCES "diagnosticos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "estancia_hospitalaria" ADD CONSTRAINT "estancia_hospitalaria_diagnosticoEgresoId_fkey" FOREIGN KEY ("diagnosticoEgresoId") REFERENCES "diagnosticos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "encuentros" ADD CONSTRAINT "encuentros_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "pacientes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "encuentros" ADD CONSTRAINT "encuentros_admisionId_fkey" FOREIGN KEY ("admisionId") REFERENCES "admisiones"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "encuentros" ADD CONSTRAINT "encuentros_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "examen_regional" ADD CONSTRAINT "examen_regional_encuentroId_fkey" FOREIGN KEY ("encuentroId") REFERENCES "encuentros"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "antecedentes" ADD CONSTRAINT "antecedentes_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "pacientes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "impresiones_diagnosticas" ADD CONSTRAINT "impresiones_diagnosticas_encuentroId_fkey" FOREIGN KEY ("encuentroId") REFERENCES "encuentros"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "citas" ADD CONSTRAINT "citas_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "pacientes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "citas" ADD CONSTRAINT "citas_medicoId_fkey" FOREIGN KEY ("medicoId") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "formato_emergencia" ADD CONSTRAINT "formato_emergencia_admisionId_fkey" FOREIGN KEY ("admisionId") REFERENCES "admisiones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "formatos_hospitalizacion" ADD CONSTRAINT "formatos_hospitalizacion_admisionId_fkey" FOREIGN KEY ("admisionId") REFERENCES "admisiones"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "formatos_hospitalizacion" ADD CONSTRAINT "formatos_hospitalizacion_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "pacientes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "signos_vitales_hosp" ADD CONSTRAINT "signos_vitales_hosp_formatoHospId_fkey" FOREIGN KEY ("formatoHospId") REFERENCES "formatos_hospitalizacion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "horarios_medicos" ADD CONSTRAINT "horarios_medicos_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "laboratorios" ADD CONSTRAINT "laboratorios_formatoHospId_fkey" FOREIGN KEY ("formatoHospId") REFERENCES "formatos_hospitalizacion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "laboratorios" ADD CONSTRAINT "laboratorios_registradoPor_fkey" FOREIGN KEY ("registradoPor") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "estudios_especiales" ADD CONSTRAINT "estudios_especiales_formatoHospId_fkey" FOREIGN KEY ("formatoHospId") REFERENCES "formatos_hospitalizacion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "estudios_especiales" ADD CONSTRAINT "estudios_especiales_registradoPor_fkey" FOREIGN KEY ("registradoPor") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "electrocardiogramas" ADD CONSTRAINT "electrocardiogramas_formatoHospId_fkey" FOREIGN KEY ("formatoHospId") REFERENCES "formatos_hospitalizacion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "electrocardiogramas" ADD CONSTRAINT "electrocardiogramas_registradoPor_fkey" FOREIGN KEY ("registradoPor") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "antecedentes_detallados" ADD CONSTRAINT "antecedentes_detallados_formatoHospId_fkey" FOREIGN KEY ("formatoHospId") REFERENCES "formatos_hospitalizacion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "examen_funcional" ADD CONSTRAINT "examen_funcional_formatoHospId_fkey" FOREIGN KEY ("formatoHospId") REFERENCES "formatos_hospitalizacion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "examen_fisico_completo" ADD CONSTRAINT "examen_fisico_completo_formatoHospId_fkey" FOREIGN KEY ("formatoHospId") REFERENCES "formatos_hospitalizacion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resumen_ingreso" ADD CONSTRAINT "resumen_ingreso_formatoHospId_fkey" FOREIGN KEY ("formatoHospId") REFERENCES "formatos_hospitalizacion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ordenes_medicas" ADD CONSTRAINT "ordenes_medicas_formatoHospId_fkey" FOREIGN KEY ("formatoHospId") REFERENCES "formatos_hospitalizacion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ordenes_medicas" ADD CONSTRAINT "ordenes_medicas_ordenadoPor_fkey" FOREIGN KEY ("ordenadoPor") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ordenes_medicas" ADD CONSTRAINT "ordenes_medicas_cumplidaPor_fkey" FOREIGN KEY ("cumplidaPor") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evoluciones_medicas" ADD CONSTRAINT "evoluciones_medicas_formatoHospId_fkey" FOREIGN KEY ("formatoHospId") REFERENCES "formatos_hospitalizacion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evoluciones_medicas" ADD CONSTRAINT "evoluciones_medicas_evolucionadoPor_fkey" FOREIGN KEY ("evolucionadoPor") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interconsultas" ADD CONSTRAINT "interconsultas_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "pacientes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interconsultas" ADD CONSTRAINT "interconsultas_admisionId_fkey" FOREIGN KEY ("admisionId") REFERENCES "admisiones"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interconsultas" ADD CONSTRAINT "interconsultas_medicoSolicitanteId_fkey" FOREIGN KEY ("medicoSolicitanteId") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "interconsultas" ADD CONSTRAINT "interconsultas_medicoDestinoId_fkey" FOREIGN KEY ("medicoDestinoId") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;
