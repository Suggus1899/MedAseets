import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateInterconsultaDto } from './dto/create-interconsulta.dto';
import { UpdateInterconsultaDto } from './dto/update-interconsulta.dto';
import { AceptarInterconsultaDto } from './dto/aceptar-interconsulta.dto';
import { CompletarInterconsultaDto } from './dto/completar-interconsulta.dto';
import { RechazarInterconsultaDto } from './dto/rechazar-interconsulta.dto';
import { ESPECIALIDADES_MEDICAS } from '../config/especialidades.config';

@Injectable()
export class InterconsultasService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateInterconsultaDto) {
    if (!dto.pacienteId || !dto.medicoSolicitanteId || !dto.especialidadDestino || !dto.motivoInterconsulta) {
      throw new BadRequestException(
        'Campos requeridos: pacienteId, medicoSolicitanteId, especialidadDestino, motivoInterconsulta',
      );
    }

    const paciente = await this.prisma.paciente.findUnique({ where: { id: dto.pacienteId } });
    if (!paciente) {
      throw new NotFoundException('Paciente no encontrado');
    }

    const medicoSolicitante = await this.prisma.usuario.findUnique({
      where: { id: dto.medicoSolicitanteId },
    });
    if (!medicoSolicitante) {
      throw new NotFoundException('Médico solicitante no encontrado');
    }

    return this.prisma.interconsulta.create({
      data: {
        pacienteId: dto.pacienteId,
        admisionId: dto.admisionId ?? null,
        medicoSolicitanteId: dto.medicoSolicitanteId,
        especialidadOrigen: dto.especialidadOrigen || medicoSolicitante.especialidad || 'NO_ESPECIFICADA',
        especialidadDestino: dto.especialidadDestino,
        medicoDestinoId: dto.medicoDestinoId ?? null,
        motivoInterconsulta: dto.motivoInterconsulta,
        resumenClinico: dto.resumenClinico,
        preguntaEspecifica: dto.preguntaEspecifica,
        diagnosticoPresuntivo: dto.diagnosticoPresuntivo,
        prioridad: dto.prioridad || 'NORMAL',
        estado: dto.estado || 'PENDIENTE',
      },
      include: {
        paciente: { select: { id: true, nroHistoria: true, apellidosNombres: true, ci: true } },
        medicoSolicitante: { select: { id: true, nombre: true, especialidad: true } },
        medicoDestino: { select: { id: true, nombre: true, especialidad: true } },
      },
    });
  }

  async findAll(query: { pacienteId?: string; estado?: string }) {
    const { pacienteId, estado } = query;
    return this.prisma.interconsulta.findMany({
      where: {
        pacienteId: pacienteId ? Number(pacienteId) : undefined,
        estado: estado || undefined,
      },
      orderBy: { fechaSolicitud: 'desc' },
    });
  }

  async findPendientes(especialidad: string) {
    return this.prisma.interconsulta.findMany({
      where: {
        especialidadDestino: especialidad,
        estado: { in: ['PENDIENTE', 'EN_PROCESO'] },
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
          },
        },
        medicoSolicitante: { select: { id: true, nombre: true, especialidad: true } },
        admision: {
          select: { id: true, tipo: true, servicio: true, habitacion: true, cama: true, estado: true },
        },
      },
      orderBy: [{ prioridad: 'asc' }, { fechaSolicitud: 'asc' }],
    });
  }

  async findRecibidas(medicoId: number, estado?: string) {
    const medico = await this.prisma.usuario.findUnique({ where: { id: medicoId } });
    if (!medico) {
      return { data: [], count: 0, message: 'Médico no encontrado en el sistema' };
    }

    const whereClause: any = {
      OR: [
        { medicoDestinoId: medicoId },
        { AND: [{ especialidadDestino: medico.especialidad }, { medicoDestinoId: null }] },
      ],
    };

    if (estado) {
      whereClause.estado = estado;
    }

    const interconsultas = await this.prisma.interconsulta.findMany({
      where: whereClause,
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
        medicoSolicitante: { select: { id: true, nombre: true, especialidad: true } },
        admision: {
          select: { id: true, tipo: true, servicio: true, habitacion: true, cama: true, estado: true },
        },
      },
      orderBy: [{ prioridad: 'asc' }, { fechaSolicitud: 'asc' }],
    });

    return { data: interconsultas, count: interconsultas.length };
  }

  async findEnviadas(medicoId: number) {
    const interconsultas = await this.prisma.interconsulta.findMany({
      where: { medicoSolicitanteId: medicoId },
      include: {
        paciente: { select: { id: true, nroHistoria: true, apellidosNombres: true, ci: true } },
        medicoDestino: { select: { id: true, nombre: true, especialidad: true } },
      },
      orderBy: { fechaSolicitud: 'desc' },
    });

    return { data: interconsultas, count: interconsultas.length };
  }

  async findByPaciente(pacienteId: number) {
    const interconsultas = await this.prisma.interconsulta.findMany({
      where: { pacienteId },
      include: {
        medicoSolicitante: { select: { id: true, nombre: true, especialidad: true } },
        medicoDestino: { select: { id: true, nombre: true, especialidad: true } },
        admision: { select: { id: true, tipo: true, servicio: true } },
      },
      orderBy: { fechaSolicitud: 'desc' },
    });

    return { data: interconsultas, count: interconsultas.length };
  }

  async aceptar(id: number, dto: AceptarInterconsultaDto) {
    const interconsulta = await this.findOne(id);
    if (interconsulta.estado !== 'PENDIENTE') {
      throw new BadRequestException('Solo se pueden aceptar interconsultas pendientes');
    }

    return this.prisma.interconsulta.update({
      where: { id },
      data: {
        estado: 'EN_PROCESO',
        medicoDestinoId: dto.medicoDestinoId,
        fechaAceptacion: new Date(),
      },
      include: {
        paciente: { select: { id: true, nroHistoria: true, apellidosNombres: true } },
      },
    });
  }

  async completar(id: number, dto: CompletarInterconsultaDto) {
    const interconsulta = await this.findOne(id);
    if (interconsulta.estado === 'COMPLETADA') {
      throw new BadRequestException('La interconsulta ya está completada');
    }

    return this.prisma.interconsulta.update({
      where: { id },
      data: {
        estado: 'COMPLETADA',
        respuestaInterconsulta: dto.respuestaInterconsulta,
        recomendaciones: dto.recomendaciones,
        fechaRespuesta: new Date(),
      },
      include: {
        paciente: { select: { id: true, nroHistoria: true, apellidosNombres: true } },
        medicoSolicitante: { select: { id: true, nombre: true } },
        medicoDestino: { select: { id: true, nombre: true } },
      },
    });
  }

  async rechazar(id: number, dto: RechazarInterconsultaDto) {
    const interconsulta = await this.findOne(id);
    if (interconsulta.estado !== 'PENDIENTE') {
      throw new BadRequestException('Solo se pueden rechazar interconsultas pendientes');
    }

    return this.prisma.interconsulta.update({
      where: { id },
      data: {
        estado: 'RECHAZADA',
        respuestaInterconsulta: dto.motivoRechazo || 'Rechazada sin motivo especificado',
        fechaRespuesta: new Date(),
      },
    });
  }

  async findDetalle(id: number) {
    const interconsulta = await this.prisma.interconsulta.findUnique({
      where: { id },
      include: {
        paciente: {
          include: {
            personalMilitar: true,
            admisiones: {
              orderBy: { fechaAdmision: 'desc' },
              take: 5,
            },
            encuentros: {
              orderBy: { fecha: 'desc' },
              take: 10,
              include: {
                examenRegional: true,
                impresiones: true,
              },
            },
            antecedentes: true,
          },
        },
        medicoSolicitante: { select: { id: true, nombre: true, especialidad: true, cargo: true } },
        medicoDestino: { select: { id: true, nombre: true, especialidad: true, cargo: true } },
        admision: { include: { formatoEmergencia: true } },
      },
    });

    if (!interconsulta) {
      throw new NotFoundException('Interconsulta no encontrada');
    }
    return interconsulta;
  }

  listEspecialidades() {
    return ESPECIALIDADES_MEDICAS.map((esp) => esp.nombre);
  }

  async findMedicosByEspecialidad(especialidad: string) {
    const medicos = await this.prisma.usuario.findMany({
      where: {
        especialidad,
        role: 'MEDICO',
      },
      select: {
        id: true,
        nombre: true,
        especialidad: true,
        cargo: true,
      },
    });
    return { data: medicos, count: medicos.length };
  }

  async findOne(id: number) {
    const interconsulta = await this.prisma.interconsulta.findUnique({ where: { id } });
    if (!interconsulta) {
      throw new NotFoundException('Interconsulta no encontrada');
    }
    return interconsulta;
  }

  async update(id: number, dto: UpdateInterconsultaDto) {
    await this.findOne(id);
    return this.prisma.interconsulta.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.interconsulta.delete({ where: { id } });
  }
}
