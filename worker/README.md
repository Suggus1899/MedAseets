# Worker - MedAssets

Worker service para procesamiento asíncrono y tareas programadas del sistema MedAssets.

## Tecnologías

- **Runtime:** Node.js (TypeScript)
- **Queue:** BullMQ
- **Cache/Broker:** Redis
- **Scheduler:** Cron expressions

## Responsabilidades

### Generación automática de Órdenes de Trabajo
- Monitorea activos con mantenimiento preventivo programado
- Genera OTs automáticamente según frecuencia configurada
- Asigna técnicos disponibles

### Notificaciones
- Envío de emails (SendGrid)
- Envío de SMS/WhatsApp (Twilio)
- Notificaciones push

### Tareas programadas
- Backups de base de datos
- Limpieza de archivos temporales
- Generación de reportes periódicos
- Sincronización con sistemas externos

### Procesamiento de archivos
- Procesamiento de imágenes
- Generación de PDFs (etiquetas, reportes)
- Compresión de archivos

## Estructura

```
worker/
├── src/
│   ├── jobs/
│   │   ├── preventive-maintenance.job.ts
│   │   ├── notifications.job.ts
│   │   └── reports.job.ts
│   ├── processors/
│   │   ├── work-order.processor.ts
│   │   └── notification.processor.ts
│   └── config/
│       └── queue.config.ts
└── test/
```

## Configuración

1. Instalar dependencias:
```bash
npm install
```

2. Configurar variables de entorno:
```bash
cp .env.example .env
```

3. Iniciar worker:
```bash
npm run start:dev
```

## Jobs disponibles

### Mantenimiento Preventivo
- **Frecuencia:** Diaria (configurable)
- **Descripción:** Genera OTs preventivas para activos que lo requieren

### Notificaciones
- **Frecuencia:** Continua (event-driven)
- **Descripción:** Procesa cola de notificaciones y envía emails/SMS

### Reportes
- **Frecuencia:** Semanal/Mensual
- **Descripción:** Genera reportes automáticos para jefatura

### Sincronización
- **Frecuencia:** Configurable
- **Descripción:** Sincroniza datos con sistemas externos si aplica

## Monitoreo

Los workers exponen métricas para Prometheus:
- Número de jobs procesados
- Tiempo de procesamiento
- Jobs fallidos
- Cola pendiente

## Docker

```bash
# Build
docker build -t medassets-worker .

# Run
docker run medassets-worker
```

## Testing

```bash
# Tests unitarios
npm run test

# Tests de integración
npm run test:integration
```
