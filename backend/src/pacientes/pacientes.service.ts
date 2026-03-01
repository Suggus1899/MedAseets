import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreatePacienteDto } from './dto/create-paciente.dto';
import { UpdatePacienteDto } from './dto/update-paciente.dto';

@Injectable()
export class PacientesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreatePacienteDto) {
    return this.prisma.paciente.create({
      data: {
        ...dto,
        fechaNacimiento: dto.fechaNacimiento ? new Date(dto.fechaNacimiento) : undefined,
      },
    });
  }

  async findAll(query: { search?: string; estado?: string; tipo?: string }) {
    const { search, estado, tipo } = query;
    return this.prisma.paciente.findMany({
      where: {
        estadoRegistro: estado || undefined,
        tipoPaciente: tipo || undefined,
        OR: search
          ? [
              { apellidosNombres: { contains: search, mode: 'insensitive' } },
              { nroHistoria: { contains: search, mode: 'insensitive' } },
              { ci: { contains: search, mode: 'insensitive' } },
            ]
          : undefined,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const paciente = await this.prisma.paciente.findUnique({ where: { id } });
    if (!paciente) {
      throw new NotFoundException('Paciente no encontrado');
    }
    return paciente;
  }

  async update(id: number, dto: UpdatePacienteDto) {
    await this.findOne(id);
    return this.prisma.paciente.update({
      where: { id },
      data: {
        ...dto,
        fechaNacimiento: dto.fechaNacimiento ? new Date(dto.fechaNacimiento) : undefined,
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.paciente.delete({ where: { id } });
  }
}
