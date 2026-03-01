import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateCitaDto } from './dto/create-cita.dto';
import { UpdateCitaDto } from './dto/update-cita.dto';
import { CancelarCitaDto } from './dto/cancelar-cita.dto';
import { CompletarCitaDto } from './dto/completar-cita.dto';

@Injectable()
export class CitasService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateCitaDto) {
    if (!dto.pacienteId || !dto.fechaCita || !dto.especialidad) {
      throw new BadRequestException(
        'Faltan campos requeridos: pacienteId, fechaCita, especialidad',
      );
    }

    const paciente = await this.prisma.paciente.findUnique({ where: { id: dto.pacienteId } });
    if (!paciente) {
      throw new NotFoundException('El paciente no existe');
    }

    if (dto.medicoId) {
      const medico = await this.prisma.usuario.findUnique({ where: { id: dto.medicoId } });
      if (!medico) {
        throw new NotFoundException('El médico no existe');
      }
    }

    return this.prisma.cita.create({
      data: {
        ...dto,
        fechaCita: new Date(dto.fechaCita),
        horaCita: dto.horaCita || null,
        estado: dto.estado || 'PROGRAMADA',
      },
      include: {
        paciente: { select: { id: true, nroHistoria: true, apellidosNombres: true, ci: true } },
        medico: { select: { id: true, nombre: true, email: true } },
      },
    });
  }

  async findAll(query: { pacienteId?: string; estado?: string }) {
    const { pacienteId, estado } = query;
    return this.prisma.cita.findMany({
      where: {
        pacienteId: pacienteId ? Number(pacienteId) : undefined,
        estado: estado || undefined,
      },
      orderBy: { fechaCita: 'desc' },
    });
  }

  async findByPaciente(pacienteId: number, estado?: string) {
    const paciente = await this.prisma.paciente.findUnique({ where: { id: pacienteId } });
    if (!paciente) {
      throw new NotFoundException('El paciente no existe');
    }

    return this.prisma.cita.findMany({
      where: {
        pacienteId,
        estado: estado || undefined,
      },
      include: {
        paciente: { select: { id: true, nroHistoria: true, apellidosNombres: true, ci: true } },
        medico: { select: { id: true, nombre: true, email: true } },
      },
      orderBy: { fechaCita: 'desc' },
    });
  }

  async findByMedico(medicoId: number, estado?: string, fecha?: string) {
    const medico = await this.prisma.usuario.findUnique({ where: { id: medicoId } });
    if (!medico) {
      throw new NotFoundException('El médico no existe');
    }

    const where: any = { medicoId };
    if (estado) {
      where.estado = estado;
    }
    if (fecha) {
      const fechaDate = new Date(fecha);
      where.fechaCita = {
        gte: new Date(fechaDate.getFullYear(), fechaDate.getMonth(), fechaDate.getDate()),
        lt: new Date(fechaDate.getFullYear(), fechaDate.getMonth(), fechaDate.getDate() + 1),
      };
    }

    return this.prisma.cita.findMany({
      where,
      include: {
        paciente: { select: { id: true, nroHistoria: true, apellidosNombres: true, ci: true } },
        medico: { select: { id: true, nombre: true, email: true } },
      },
      orderBy: { fechaCita: 'asc' },
    });
  }

  async findOne(id: number) {
    const cita = await this.prisma.cita.findUnique({
      where: { id },
      include: {
        paciente: true,
        medico: { select: { id: true, nombre: true, email: true } },
      },
    });
    if (!cita) {
      throw new NotFoundException('Cita no encontrada');
    }
    return cita;
  }

  async update(id: number, dto: UpdateCitaDto) {
    await this.findOne(id);
    return this.prisma.cita.update({
      where: { id },
      data: {
        ...dto,
        fechaCita: dto.fechaCita ? new Date(dto.fechaCita) : undefined,
        horaCita: dto.horaCita ?? undefined,
      },
      include: {
        paciente: { select: { id: true, nroHistoria: true, apellidosNombres: true, ci: true } },
        medico: { select: { id: true, nombre: true, email: true } },
      },
    });
  }

  async cancelar(id: number, dto: CancelarCitaDto) {
    const cita = await this.findOne(id);
    if (cita.estado === 'CANCELADA') {
      throw new BadRequestException('La cita ya está cancelada');
    }

    return this.prisma.cita.update({
      where: { id },
      data: {
        estado: 'CANCELADA',
        notas: dto.motivo ? `Cancelada: ${dto.motivo}` : 'Cancelada por usuario',
      },
      include: {
        paciente: { select: { id: true, nroHistoria: true, apellidosNombres: true, ci: true } },
      },
    });
  }

  async listarProximas(dias?: string, especialidad?: string) {
    const diasNumero = Number(dias) || 30;
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fechaFinal = new Date(hoy);
    fechaFinal.setDate(fechaFinal.getDate() + diasNumero);

    const where: any = {
      fechaCita: {
        gte: hoy,
        lte: fechaFinal,
      },
      estado: { in: ['PROGRAMADA'] },
    };

    if (especialidad) {
      where.especialidad = especialidad;
    }

    return this.prisma.cita.findMany({
      where,
      include: {
        paciente: {
          select: { id: true, nroHistoria: true, apellidosNombres: true, ci: true, telefono: true },
        },
        medico: { select: { id: true, nombre: true, email: true } },
      },
      orderBy: { fechaCita: 'asc' },
    });
  }

  async listEspecialidades() {
    const especialidades = await this.prisma.cita.findMany({
      distinct: ['especialidad'],
      select: { especialidad: true },
    });

    return especialidades.map((item) => item.especialidad).sort();
  }

  async findHoyByMedico(medicoId: number) {
    const medico = await this.prisma.usuario.findUnique({ where: { id: medicoId } });
    if (!medico) {
      throw new NotFoundException('Médico no encontrado');
    }

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const manana = new Date(hoy);
    manana.setDate(manana.getDate() + 1);

    const especialidadMedico = (medico as any).especialidad || medico.cargo || '';

    const citas = await this.prisma.cita.findMany({
      where: {
        AND: [
          { fechaCita: { gte: hoy, lt: manana } },
          {
            OR: [{ medicoId }, { AND: [{ medicoId: null }, { especialidad: especialidadMedico }] }],
          },
          { estado: { in: ['PROGRAMADA', 'EN_PROCESO'] } },
        ],
      },
      include: {
        paciente: {
          select: {
            id: true,
            nroHistoria: true,
            apellidosNombres: true,
            ci: true,
            fechaNacimiento: true,
            sexo: true,
            telefono: true,
          },
        },
        medico: { select: { id: true, nombre: true } },
      },
      orderBy: [{ horaCita: 'asc' }, { fechaCita: 'asc' }],
    });

    return {
      data: citas,
      count: citas.length,
      fecha: hoy.toISOString().split('T')[0],
    };
  }

  async iniciar(id: number) {
    const cita = await this.findOne(id);
    if (cita.estado !== 'PROGRAMADA') {
      throw new BadRequestException('Solo se pueden iniciar citas programadas');
    }

    return this.prisma.cita.update({
      where: { id },
      data: { estado: 'EN_PROCESO' },
      include: {
        paciente: { select: { id: true, nroHistoria: true, apellidosNombres: true, ci: true } },
      },
    });
  }

  async completar(id: number, dto: CompletarCitaDto) {
    const cita = await this.findOne(id);
    if (cita.estado === 'COMPLETADA') {
      throw new BadRequestException('La cita ya está completada');
    }

    return this.prisma.cita.update({
      where: { id },
      data: { estado: 'COMPLETADA', notas: dto.notas || cita.notas },
      include: {
        paciente: { select: { id: true, nroHistoria: true, apellidosNombres: true, ci: true } },
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.cita.delete({ where: { id } });
  }
}
