import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateEncuentroDto } from './dto/create-encuentro.dto';
import { UpdateEncuentroDto } from './dto/update-encuentro.dto';
import { CrearEncuentroDesdeCitaDto } from './dto/crear-encuentro-desde-cita.dto';

@Injectable()
export class EncuentrosService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateEncuentroDto) {
    const paciente = await this.prisma.paciente.findUnique({ where: { id: dto.pacienteId } });
    if (!paciente) {
      throw new NotFoundException('Paciente no encontrado');
    }

    const resultado = await this.prisma.$transaction(async (tx) => {
      const encuentro = await tx.encuentro.create({
        data: {
          pacienteId: dto.pacienteId,
          admisionId: dto.admisionId ?? null,
          tipo: dto.tipo,
          fecha: dto.fecha ? new Date(dto.fecha) : new Date(),
          hora: dto.hora || null,
          motivoConsulta: dto.motivoConsulta,
          enfermedadActual: dto.enfermedadActual,
          procedencia: dto.procedencia,
          nroCama: dto.nroCama,
          examenFisico: dto.examenFisico || null,
          createdById: dto.createdById ?? null,
        },
      });

      if (dto.impresionDiagnostica) {
        await tx.impresionDiagnostica.create({
          data: {
            encuentroId: encuentro.id,
            codigoCie: dto.impresionDiagnostica.codigoCie,
            descripcion: dto.impresionDiagnostica.descripcion || dto.tratamiento,
            clase: dto.impresionDiagnostica.clase || 'PRESUNTIVO',
          },
        });
      }

      return tx.encuentro.findUnique({
        where: { id: encuentro.id },
        include: {
          paciente: { select: { id: true, nroHistoria: true, apellidosNombres: true, ci: true } },
          createdBy: { select: { id: true, nombre: true, cargo: true } },
          impresiones: true,
        },
      });
    });

    return resultado;
  }

  async createFromCita(dto: CrearEncuentroDesdeCitaDto) {
    const cita = await this.prisma.cita.findUnique({
      where: { id: dto.citaId },
      include: { paciente: true },
    });

    if (!cita) {
      throw new NotFoundException('Cita no encontrada');
    }

    if (cita.estado === 'COMPLETADA') {
      throw new BadRequestException('Esta cita ya fue atendida');
    }

    const resultado = await this.prisma.$transaction(async (tx) => {
      const encuentro = await tx.encuentro.create({
        data: {
          pacienteId: cita.pacienteId,
          tipo: 'CONSULTA',
          fecha: new Date(),
          hora: new Date().toTimeString().slice(0, 5),
          motivoConsulta: dto.motivoConsulta || cita.motivo || undefined,
          enfermedadActual: dto.enfermedadActual,
          procedencia: 'CITA_PROGRAMADA',
          createdById: dto.medicoId,
        },
      });

      if (dto.impresionDiagnostica || dto.tratamiento) {
        await tx.impresionDiagnostica.create({
          data: {
            encuentroId: encuentro.id,
            codigoCie: dto.impresionDiagnostica?.codigoCie,
            descripcion: dto.impresionDiagnostica?.descripcion || dto.tratamiento,
            clase: dto.impresionDiagnostica?.clase || 'PRESUNTIVO',
          },
        });
      }

      await tx.cita.update({
        where: { id: dto.citaId },
        data: { estado: 'COMPLETADA', notas: dto.observaciones },
      });

      return tx.encuentro.findUnique({
        where: { id: encuentro.id },
        include: {
          paciente: { select: { id: true, nroHistoria: true, apellidosNombres: true, ci: true } },
          createdBy: { select: { id: true, nombre: true } },
          impresiones: true,
        },
      });
    });

    return resultado;
  }

  async findAll(query: { pacienteId?: string; tipo?: string }) {
    const { pacienteId, tipo } = query;
    return this.prisma.encuentro.findMany({
      where: {
        pacienteId: pacienteId ? Number(pacienteId) : undefined,
        tipo: tipo || undefined,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByPaciente(pacienteId: number) {
    const paciente = await this.prisma.paciente.findUnique({ where: { id: pacienteId } });
    if (!paciente) {
      throw new NotFoundException('Paciente no encontrado');
    }

    const encuentros = await this.prisma.encuentro.findMany({
      where: { pacienteId },
      include: {
        createdBy: { select: { id: true, nombre: true, cargo: true, role: true } },
        impresiones: true,
        admision: { select: { id: true, tipo: true, servicio: true } },
      },
      orderBy: [{ fecha: 'desc' }, { hora: 'desc' }],
    });

    return { data: encuentros, count: encuentros.length };
  }

  async findHoy() {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const manana = new Date(hoy);
    manana.setDate(manana.getDate() + 1);

    const encuentros = await this.prisma.encuentro.findMany({
      where: { fecha: { gte: hoy, lt: manana } },
      include: {
        paciente: { select: { id: true, nroHistoria: true, apellidosNombres: true, ci: true } },
        createdBy: { select: { id: true, nombre: true, cargo: true } },
      },
      orderBy: [{ hora: 'desc' }],
    });

    return {
      data: encuentros,
      count: encuentros.length,
      fecha: hoy.toISOString().split('T')[0],
    };
  }

  async findByTipo(tipo: string) {
    const tiposPermitidos = ['EMERGENCIA', 'HOSPITALIZACION', 'CONSULTA', 'OTRO'];
    if (!tiposPermitidos.includes(tipo.toUpperCase())) {
      throw new BadRequestException({ error: 'Tipo de encuentro inválido', tiposPermitidos });
    }

    const encuentros = await this.prisma.encuentro.findMany({
      where: { tipo: tipo.toUpperCase() },
      include: {
        paciente: { select: { id: true, nroHistoria: true, apellidosNombres: true, ci: true } },
        createdBy: { select: { id: true, nombre: true, cargo: true } },
      },
      orderBy: [{ fecha: 'desc' }, { hora: 'desc' }],
      take: 100,
    });

    return { data: encuentros, count: encuentros.length, tipo: tipo.toUpperCase() };
  }

  async findOne(id: number) {
    const encuentro = await this.prisma.encuentro.findUnique({
      where: { id },
      include: {
        paciente: {
          select: {
            id: true,
            nroHistoria: true,
            apellidosNombres: true,
            ci: true,
            fechaNacimiento: true,
            sexo: true,
          },
        },
        createdBy: { select: { id: true, nombre: true, cargo: true, role: true, email: true } },
        examenRegional: true,
        impresiones: { orderBy: { createdAt: 'desc' } },
        admision: {
          select: { id: true, tipo: true, servicio: true, fechaAdmision: true, formaIngreso: true },
        },
      },
    });
    if (!encuentro) {
      throw new NotFoundException('Encuentro no encontrado');
    }
    return encuentro;
  }

  async update(id: number, dto: UpdateEncuentroDto) {
    await this.findOne(id);
    return this.prisma.encuentro.update({
      where: { id },
      data: {
        ...dto,
        fecha: dto.fecha ? new Date(dto.fecha) : undefined,
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.encuentro.delete({ where: { id } });
  }
}
