import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateAssetDto } from './dto/create-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';

@Injectable()
export class AssetsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateAssetDto) {
    return this.prisma.asset.create({
      data: {
        ...dto,
        acquisitionDate: new Date(dto.acquisitionDate),
        warrantyExpiry: dto.warrantyExpiry ? new Date(dto.warrantyExpiry) : undefined,
        lastMaintenanceDate: dto.lastMaintenanceDate
          ? new Date(dto.lastMaintenanceDate)
          : undefined,
        nextMaintenanceDate: dto.nextMaintenanceDate
          ? new Date(dto.nextMaintenanceDate)
          : undefined,
      },
    });
  }

  async findAll(query: {
    status?: string;
    location?: string;
    department?: string;
    riskClass?: string;
    category?: string;
    search?: string;
  }) {
    const { status, location, department, riskClass, category, search } = query;

    return this.prisma.asset.findMany({
      where: {
        status: status as any,
        location: location ? { contains: location, mode: 'insensitive' } : undefined,
        department: department ? { contains: department, mode: 'insensitive' } : undefined,
        riskClass: riskClass as any,
        category: category as any,
        OR: search
          ? [
              { name: { contains: search, mode: 'insensitive' } },
              { code: { contains: search, mode: 'insensitive' } },
              { serialNumber: { contains: search, mode: 'insensitive' } },
            ]
          : undefined,
      },
      include: { catalog: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const asset = await this.prisma.asset.findUnique({
      where: { id },
      include: { catalog: true },
    });
    if (!asset) {
      throw new NotFoundException('Activo no encontrado');
    }
    return asset;
  }

  async update(id: string, dto: UpdateAssetDto) {
    await this.findOne(id);
    return this.prisma.asset.update({
      where: { id },
      data: {
        ...dto,
        acquisitionDate: dto.acquisitionDate ? new Date(dto.acquisitionDate) : undefined,
        warrantyExpiry: dto.warrantyExpiry ? new Date(dto.warrantyExpiry) : undefined,
        lastMaintenanceDate: dto.lastMaintenanceDate
          ? new Date(dto.lastMaintenanceDate)
          : undefined,
        nextMaintenanceDate: dto.nextMaintenanceDate
          ? new Date(dto.nextMaintenanceDate)
          : undefined,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.asset.delete({ where: { id } });
  }
}
