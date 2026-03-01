#!/usr/bin/env node

/**
 * Script para convertir el esquema de Prisma de PostgreSQL a SQLite
 * Este script reemplaza tipos incompatibles con SQLite
 */

const fs = require('fs');

// Leer el archivo schema.prisma
const schemaPath = './prisma/schema.prisma';
let schemaContent = fs.readFileSync(schemaPath, 'utf8');

// Eliminar todas las declaraciones de enum (SQLite no soporta enums nativos)
schemaContent = schemaContent.replace(/enum\s+\w+\s*\{[\s\S]*?\}\s*\n*/g, '');

// Reemplazar tipos incompatibles
const replacements = [
  // Reemplazar tipos de columna específicos
  [/@@map\("[^"]+"\)\s*\n/g, ''], // Remover @@map directives
  [/@db\.Decimal\([^)]+\)/g, ''], // Remover tipos decimales
  [/@db\.VarChar\([^)]+\)/g, ''], // Remover tipos VarChar
  [/@db\.Date/g, ''], // Remover tipo Date
  [/@db\.Time/g, ''], // Remover tipo Time
  [/@db\.Text/g, ''], // Remover tipo Text
  [/@db\.Timestamptz\(\)/g, ''], // Remover tipo Timestamptz
  [/@db\.Timestamp/g, ''], // Remover tipo Timestamp
  
  // Reemplazar valores por defecto para enums con strings
  [/role\s+UserRole\s*@default\((\w+)\)/g, 'role       String   @default("$1")'],
  [/status\s+AssetStatus\s*@default\((\w+)\)/g, 'status     String   @default("$1")'],
  [/status\s+SparePartStatus\s*@default\((\w+)\)/g, 'status     String   @default("$1")'],
  [/type\s+WorkOrderType\s*@default\((\w+)\)/g, 'type       String   @default("$1")'],
  [/status\s+WorkOrderStatus\s*@default\((\w+)\)/g, 'status     String   @default("$1")'],
  [/priority\s+WorkOrderPriority\s*@default\((\w+)\)/g, 'priority   String   @default("$1")'],
  [/type\s+MovementType\s*@default\((\w+)\)/g, 'type       String   @default("$1")'],
  [/action\s+AuditAction\s*@default\((\w+)\)/g, 'action     String   @default("$1")'],
  
  // Reemplazar otros campos de enum que no tienen valor por defecto
  [/riskClass\s+RiskClass\?/g, 'riskClass  String?'],
  [/category\s+DeviceCategory\?/g, 'category   String?'],
  [/shift\s+ClinicalShift/g, 'shift      String'],
  [/entryType\s+ClinicalEntryType/g, 'entryType  String'],
];

replacements.forEach(([pattern, replacement]) => {
  schemaContent = schemaContent.replace(pattern, replacement);
});

// Escribir el archivo actualizado
fs.writeFileSync(schemaPath, schemaContent);

console.log('¡Esquema de Prisma actualizado para compatibilidad con SQLite!');
console.log('NOTA: Deberás revisar manualmente el archivo para asegurarte de que todos los tipos sean correctos.');