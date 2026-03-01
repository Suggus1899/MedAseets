import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreatePersonalAutorizadoDto } from './dto/create-personal-autorizado.dto';
import { UpdatePersonalAutorizadoDto } from './dto/update-personal-autorizado.dto';

@Injectable()
export class PersonalAutorizadoService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreatePersonalAutorizadoDto) {
    return this.prisma.personalAutorizado.create({
      data: {
        ...dto,
        fechaIngreso: new Date(dto.fechaIngreso),
        fechaVencimiento: dto.fechaVencimiento ? new Date(dto.fechaVencimiento) : undefined,
        fechaRegistro: dto.fechaRegistro ? new Date(dto.fechaRegistro) : undefined,
      },
    });
  }

  async findAll(query: { search?: string; estado?: string; rol?: string }) {
    const { search, estado, rol } = query;
    return this.prisma.personalAutorizado.findMany({
      where: {
        estado: estado || undefined,
        rolAutorizado: rol || undefined,
        OR: search
          ? [
              { nombreCompleto: { contains: search, mode: 'insensitive' } },
              { ci: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
            ]
          : undefined,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const record = await this.prisma.personalAutorizado.findUnique({ where: { id } });
    if (!record) {
      throw new NotFoundException('Registro no encontrado');
    }
    return record;
  }

  async update(id: number, dto: UpdatePersonalAutorizadoDto) {
    await this.findOne(id);
    return this.prisma.personalAutorizado.update({
      where: { id },
      data: {
        ...dto,
        fechaIngreso: dto.fechaIngreso ? new Date(dto.fechaIngreso) : undefined,
        fechaVencimiento: dto.fechaVencimiento ? new Date(dto.fechaVencimiento) : undefined,
        fechaRegistro: dto.fechaRegistro ? new Date(dto.fechaRegistro) : undefined,
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.personalAutorizado.delete({ where: { id } });
  }
}
