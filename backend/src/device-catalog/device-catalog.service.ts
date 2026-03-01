import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateDeviceCatalogDto } from './dto/create-device-catalog.dto';
import { UpdateDeviceCatalogDto } from './dto/update-device-catalog.dto';

@Injectable()
export class DeviceCatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateDeviceCatalogDto) {
    return this.prisma.medicalDeviceCatalog.create({ data: dto });
  }

  async findAll(query: { search?: string; category?: string; riskClass?: string }) {
    const { search, category, riskClass } = query;
    return this.prisma.medicalDeviceCatalog.findMany({
      where: {
        category: category as any,
        riskClass: riskClass as any,
        name: search ? { contains: search, mode: 'insensitive' } : undefined,
      },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const item = await this.prisma.medicalDeviceCatalog.findUnique({ where: { id } });
    if (!item) {
      throw new NotFoundException('Dispositivo no encontrado en catálogo');
    }
    return item;
  }

  async update(id: string, dto: UpdateDeviceCatalogDto) {
    await this.findOne(id);
    return this.prisma.medicalDeviceCatalog.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.medicalDeviceCatalog.delete({ where: { id } });
  }
}
