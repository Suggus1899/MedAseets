import { config } from 'dotenv';
import { PreventiveMaintenanceJob } from './jobs/preventive-maintenance.job';

// Load environment variables
config();

async function bootstrap() {
  console.log('🔧 Starting MedAssets Worker...');

  // Initialize jobs
  const preventiveMaintenanceJob = new PreventiveMaintenanceJob();
  await preventiveMaintenanceJob.start();

  console.log('✅ Worker started successfully');

  // Graceful shutdown
  process.on('SIGTERM', async () => {
    console.log('⚠️  SIGTERM received, shutting down gracefully...');
    await preventiveMaintenanceJob.stop();
    process.exit(0);
  });

  process.on('SIGINT', async () => {
    console.log('⚠️  SIGINT received, shutting down gracefully...');
    await preventiveMaintenanceJob.stop();
    process.exit(0);
  });
}

bootstrap();
