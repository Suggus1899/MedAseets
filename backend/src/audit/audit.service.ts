import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateAuditDto } from './dto/create-audit.dto';

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateAuditDto) {
    return this.prisma.auditLog.create({
      data: {
        entity: dto.entity,
        entityId: dto.entityId,
        action: dto.action,
        changes: dto.changes,
        userId: dto.userId,
      },
      include: { performedBy: true },
    });
  }

  async findAll() {
    return this.prisma.auditLog.findMany({
      include: { performedBy: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const log = await this.prisma.auditLog.findUnique({
      where: { id },
      include: { performedBy: true },
    });
    if (!log) {
      throw new NotFoundException('Registro de auditoría no encontrado');
    }
    return log;
  }
}
