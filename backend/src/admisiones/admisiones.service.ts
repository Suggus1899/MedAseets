import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateAdmisionDto } from './dto/create-admision.dto';
import { UpdateAdmisionDto } from './dto/update-admision.dto';

@Injectable()
export class AdmisionesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateAdmisionDto) {
    return this.prisma.admision.create({
      data: {
        ...dto,
        fechaAdmision: new Date(dto.fechaAdmision),
        fechaAlta: dto.fechaAlta ? new Date(dto.fechaAlta) : undefined,
      },
    });
  }

  async findAll(query: { pacienteId?: string; estado?: string }) {
    const { pacienteId, estado } = query;
    return this.prisma.admision.findMany({
      where: {
        pacienteId: pacienteId ? Number(pacienteId) : undefined,
        estado: estado || undefined,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const admision = await this.prisma.admision.findUnique({ where: { id } });
    if (!admision) {
      throw new NotFoundException('Admisión no encontrada');
    }
    return admision;
  }

  async update(id: number, dto: UpdateAdmisionDto) {
    await this.findOne(id);
    return this.prisma.admision.update({
      where: { id },
      data: {
        ...dto,
        fechaAdmision: dto.fechaAdmision ? new Date(dto.fechaAdmision) : undefined,
        fechaAlta: dto.fechaAlta ? new Date(dto.fechaAlta) : undefined,
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.admision.delete({ where: { id } });
  }
}
