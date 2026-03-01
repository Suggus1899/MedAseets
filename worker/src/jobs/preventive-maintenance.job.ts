import { Queue, Worker } from 'bullmq';
import { getRedisConnection } from '../config/redis.config';
import { PrismaClient } from '@prisma/client';

export class PreventiveMaintenanceJob {
  private queue: Queue;
  private worker: Worker;
  private prisma: PrismaClient;

  constructor() {
    const connection = getRedisConnection();
    this.prisma = new PrismaClient();
    this.queue = new Queue('preventive-maintenance', { connection });
    
    this.worker = new Worker(
      'preventive-maintenance',
      async (job) => {
        console.log(`Processing preventive maintenance job: ${job.id}`);
        await this.runMaintenanceCycle();
        return { success: true };
      },
      { connection }
    );
  }

  async start() {
    console.log('📋 Preventive maintenance job scheduler started');
    
    // Schedule daily check at midnight
    await this.queue.add(
      'check-assets',
      {},
      {
        repeat: {
          pattern: '0 0 * * *', // Daily at midnight
        },
      }
    );
  }

  async stop() {
    await this.queue.close();
    await this.worker.close();
    await this.prisma.$disconnect();
  }

  private async runMaintenanceCycle() {
    const now = new Date();
    const assets = await this.prisma.asset.findMany({
      where: {
        maintenanceFrequencyDays: { not: null },
      },
    });

    for (const asset of assets) {
      const frequency = asset.maintenanceFrequencyDays || 0;
      if (!frequency) continue;

      const baseDate = asset.nextMaintenanceDate || asset.lastMaintenanceDate || asset.acquisitionDate;
      const nextDate = asset.nextMaintenanceDate || this.addDays(baseDate, frequency);

      if (nextDate > now) {
        continue;
      }

      const existing = await this.prisma.workOrder.findFirst({
        where: {
          assetId: asset.id,
          type: 'PREVENTIVE',
          status: { in: ['PENDING', 'IN_PROGRESS'] },
        },
      });

      if (existing) {
        continue;
      }

      const code = `OT-${asset.code}-${now.getTime()}`;

      await this.prisma.$transaction([
        this.prisma.workOrder.create({
          data: {
            code,
            type: 'PREVENTIVE',
            status: 'PENDING',
            priority: 'MEDIUM',
            title: `Mantenimiento preventivo - ${asset.name}`,
            description: `OT preventiva generada automáticamente para el activo ${asset.code}`,
            scheduledDate: nextDate,
            assetId: asset.id,
          },
        }),
        this.prisma.asset.update({
          where: { id: asset.id },
          data: {
            nextMaintenanceDate: this.addDays(nextDate, frequency),
          },
        }),
      ]);
    }
  }

  private addDays(date: Date, days: number) {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }
}
