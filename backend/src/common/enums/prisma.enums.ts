export enum AssetStatus {
  OPERATIONAL = 'OPERATIONAL',
  MAINTENANCE = 'MAINTENANCE',
  OUT_OF_SERVICE = 'OUT_OF_SERVICE',
  DECOMMISSIONED = 'DECOMMISSIONED',
}

export enum UserRole {
  ADMIN = 'ADMIN',
  BIOMEDICAL_MANAGER = 'BIOMEDICAL_MANAGER',
  TECHNICIAN = 'TECHNICIAN',
  PROVIDER = 'PROVIDER',
}

export enum WorkOrderType {
  PREVENTIVE = 'PREVENTIVE',
  CORRECTIVE = 'CORRECTIVE',
}

export enum WorkOrderStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum WorkOrderPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export enum SparePartStatus {
  IN_STOCK = 'IN_STOCK',
  LOW_STOCK = 'LOW_STOCK',
  OUT_OF_STOCK = 'OUT_OF_STOCK',
}

export enum MovementType {
  IN = 'IN',
  OUT = 'OUT',
}

export enum RiskClass {
  CLASS_I = 'CLASS_I',
  CLASS_II = 'CLASS_II',
  CLASS_III = 'CLASS_III',
  CLASS_IV = 'CLASS_IV',
}

export enum DeviceCategory {
  NON_INVASIVE = 'NON_INVASIVE',
  INVASIVE = 'INVASIVE',
  ACTIVE = 'ACTIVE',
  IVD = 'IVD',
}

export enum ClinicalShift {
  MORNING = 'MORNING',
  AFTERNOON = 'AFTERNOON',
  NIGHT = 'NIGHT',
}

export enum ClinicalEntryType {
  MEDICAL = 'MEDICAL',
  NURSING = 'NURSING',
  LAB = 'LAB',
  ORDER = 'ORDER',
  TREATMENT = 'TREATMENT',
  OTHER = 'OTHER',
}
