import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class FormatoEmergenciaService {
  constructor(private readonly prisma: PrismaService) {}

  async createOrUpdate(payload: any) {
    const { admisionId } = payload;
    if (!admisionId) {
      throw new BadRequestException('admisionId es requerido');
    }

    const admision = await this.prisma.admision.findUnique({ where: { id: Number(admisionId) } });
    if (!admision) {
      throw new NotFoundException('Admisión no encontrada');
    }
    if (admision.tipo !== 'EMERGENCIA') {
      throw new BadRequestException('Esta admisión no es de tipo EMERGENCIA');
    }

    const data = {
      motivoConsulta: payload.motivoConsulta || null,
      enfermedadActual: payload.enfermedadActual || null,
      antecedentesPersonales: payload.antecedentesPersonales || null,
      antecedentesFamiliares: payload.antecedentesFamiliares || null,
      habitosPsicobiologicos: payload.habitosPsicobiologicos || null,
      fechaExamen: payload.fechaExamen ? new Date(payload.fechaExamen) : null,
      horaExamen: payload.horaExamen ? new Date(`1970-01-01T${payload.horaExamen}`) : null,
      peso: payload.peso !== undefined ? Number(payload.peso) : null,
      talla: payload.talla !== undefined ? Number(payload.talla) : null,
      fc: payload.fc !== undefined ? Number(payload.fc) : null,
      fr: payload.fr !== undefined ? Number(payload.fr) : null,
      temperatura: payload.temperatura !== undefined ? Number(payload.temperatura) : null,
      taSistolica: payload.taSistolica !== undefined ? Number(payload.taSistolica) : null,
      taDiastolica: payload.taDiastolica !== undefined ? Number(payload.taDiastolica) : null,
      examenGeneral: payload.examenGeneral || null,
      piel: payload.piel || null,
      cabeza: payload.cabeza || null,
      cuello: payload.cuello || null,
      torax: payload.torax || null,
      pulmones: payload.pulmones || null,
      cardiovascular: payload.cardiovascular || null,
      abdomen: payload.abdomen || null,
      genital: payload.genital || null,
      anoRecto: payload.anoRecto || null,
      neurologico: payload.neurologico || null,
      impresionDx: payload.impresionDx || null,
      requiereHospitalizacion: payload.requiereHospitalizacion === true,
      observaciones: payload.observaciones || null,
    };

    const existente = await this.prisma.formatoEmergencia.findUnique({
      where: { admisionId: Number(admisionId) },
    });

    if (existente) {
      return this.prisma.formatoEmergencia.update({
        where: { admisionId: Number(admisionId) },
        data,
      });
    }

    return this.prisma.formatoEmergencia.create({
      data: {
        admisionId: Number(admisionId),
        ...data,
      },
    });
  }

  async findByAdmision(admisionId: number) {
    const formato = await this.prisma.formatoEmergencia.findUnique({
      where: { admisionId },
      include: {
        admision: {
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
          },
        },
      },
    });

    if (!formato) {
      throw new NotFoundException('Formato de emergencia no encontrado');
    }

    return formato;
  }
}
