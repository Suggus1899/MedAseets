import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class FormatoHospitalizacionService {
  constructor(private readonly prisma: PrismaService) {}

  private parseFechaHora(data: any) {
    const processed = { ...data } as any;

    if (typeof data.fecha === 'string') {
      processed.fecha = new Date(data.fecha);
    }

    if (typeof data.hora === 'string') {
      const [hours, minutes] = data.hora.split(':');
      const date = new Date('1970-01-01T00:00:00Z');
      date.setUTCHours(Number(hours), Number(minutes), 0, 0);
      processed.hora = date;
    }

    return processed;
  }

  private parseHoraOnly(hora: any) {
    if (hora instanceof Date) {
      return hora;
    }
    if (typeof hora === 'string') {
      const [hours, minutes] = hora.split(':');
      const date = new Date('1970-01-01T00:00:00Z');
      date.setUTCHours(Number(hours), Number(minutes), 0, 0);
      return date;
    }
    return new Date();
  }

  async findByAdmision(admisionId: number) {
    const formato = await this.prisma.formatoHospitalizacion.findFirst({
      where: { admisionId },
      include: {
        signosVitales: { orderBy: { createdAt: 'desc' } },
        laboratorios: { orderBy: { fecha: 'desc' } },
        estudiosEspeciales: { orderBy: { fecha: 'desc' } },
        electrocardiogramas: { orderBy: { fecha: 'desc' } },
        antecedentesDetallados: true,
        examenFuncional: true,
        examenFisicoCompleto: true,
        resumenIngreso: true,
        ordenesMedicas: { orderBy: { fecha: 'desc' } },
        evolucionesMedicas: { orderBy: { fecha: 'desc' } },
      },
    });

    if (!formato) {
      throw new NotFoundException('Formato de hospitalización no encontrado');
    }

    return formato;
  }

  async createFormato(payload: any) {
    const { admisionId, pacienteId } = payload;
    if (!admisionId || !pacienteId) {
      throw new BadRequestException('admisionId y pacienteId son requeridos');
    }

    return this.prisma.formatoHospitalizacion.upsert({
      where: { admisionId: Number(admisionId) },
      create: {
        admisionId: Number(admisionId),
        pacienteId: Number(pacienteId),
      },
      update: {},
      include: {
        signosVitales: true,
        laboratorios: true,
        estudiosEspeciales: true,
        electrocardiogramas: true,
        antecedentesDetallados: true,
        examenFuncional: true,
        examenFisicoCompleto: true,
        resumenIngreso: true,
        ordenesMedicas: true,
        evolucionesMedicas: true,
      },
    });
  }

  async addSignosVitales(formatoId: number, payload: any) {
    if (!payload.medicoId) {
      throw new BadRequestException('medicoId es requerido');
    }

    const processed = this.parseFechaHora(payload);
    if (!processed.hora) {
      processed.hora = this.parseHoraOnly(payload.hora);
    }

    const numericFields = ['taSistolica', 'taDiastolica', 'tam', 'fc', 'fr', 'temperatura', 'spo2'];
    for (const field of numericFields) {
      if (processed[field] !== undefined && processed[field] !== null) {
        processed[field] = Number(processed[field]);
      }
    }

    return this.prisma.signosVitalesHosp.create({
      data: {
        formatoHospId: formatoId,
        medicoId: Number(payload.medicoId),
        hora: processed.hora,
        taSistolica: processed.taSistolica,
        taDiastolica: processed.taDiastolica,
        tam: processed.tam,
        fc: processed.fc,
        fr: processed.fr,
        temperatura: processed.temperatura,
        spo2: processed.spo2,
        observacion: processed.observacion,
        registradoPor: processed.registradoPor ? Number(processed.registradoPor) : null,
      },
    });
  }

  async updateSignosVitales(id: number, payload: any) {
    const processed = this.parseFechaHora(payload);
    if (processed.hora) {
      processed.hora = this.parseHoraOnly(payload.hora);
    }

    const numericFields = ['taSistolica', 'taDiastolica', 'tam', 'fc', 'fr', 'temperatura', 'spo2'];
    for (const field of numericFields) {
      if (processed[field] !== undefined && processed[field] !== null) {
        processed[field] = Number(processed[field]);
      }
    }

    return this.prisma.signosVitalesHosp.update({
      where: { id },
      data: processed,
    });
  }

  async deleteSignosVitales(id: number) {
    await this.prisma.signosVitalesHosp.delete({ where: { id } });
  }

  async addLaboratorio(formatoId: number, payload: any) {
    const processed = this.parseFechaHora(payload);
    return this.prisma.laboratorio.create({
      data: {
        formatoHospId: formatoId,
        ...processed,
      },
    });
  }

  async deleteLaboratorio(id: number) {
    await this.prisma.laboratorio.delete({ where: { id } });
  }

  async addEstudioEspecial(formatoId: number, payload: any) {
    const processed = this.parseFechaHora(payload);
    return this.prisma.estudioEspecial.create({
      data: {
        formatoHospId: formatoId,
        ...processed,
      },
    });
  }

  async deleteEstudioEspecial(id: number) {
    await this.prisma.estudioEspecial.delete({ where: { id } });
  }

  async addElectrocardiograma(formatoId: number, payload: any) {
    const processed = this.parseFechaHora(payload);
    return this.prisma.electrocardiograma.create({
      data: {
        formatoHospId: formatoId,
        ...processed,
      },
    });
  }

  async updateElectrocardiograma(id: number, payload: any) {
    const processed = this.parseFechaHora(payload);
    return this.prisma.electrocardiograma.update({
      where: { id },
      data: processed,
    });
  }

  async deleteElectrocardiograma(id: number) {
    await this.prisma.electrocardiograma.delete({ where: { id } });
  }

  async updateAntecedentesDetallados(formatoId: number, payload: any) {
    const existente = await this.prisma.antecedentesDetallados.findFirst({
      where: { formatoHospId: formatoId },
    });

    if (existente) {
      return this.prisma.antecedentesDetallados.update({
        where: { id: existente.id },
        data: payload,
      });
    }

    return this.prisma.antecedentesDetallados.create({
      data: { formatoHospId: formatoId, ...payload },
    });
  }

  async updateExamenFuncional(formatoId: number, payload: any) {
    const existente = await this.prisma.examenFuncional.findFirst({
      where: { formatoHospId: formatoId },
    });

    if (existente) {
      return this.prisma.examenFuncional.update({
        where: { id: existente.id },
        data: payload,
      });
    }

    return this.prisma.examenFuncional.create({
      data: { formatoHospId: formatoId, ...payload },
    });
  }

  async updateExamenFisicoCompleto(formatoId: number, payload: any) {
    const processed = this.parseFechaHora(payload);
    const existente = await this.prisma.examenFisicoCompleto.findFirst({
      where: { formatoHospId: formatoId },
    });

    if (existente) {
      return this.prisma.examenFisicoCompleto.update({
        where: { id: existente.id },
        data: processed,
      });
    }

    return this.prisma.examenFisicoCompleto.create({
      data: { formatoHospId: formatoId, ...processed },
    });
  }

  async updateResumenIngreso(formatoId: number, payload: any) {
    const processed = this.parseFechaHora(payload);
    const existente = await this.prisma.resumenIngreso.findFirst({
      where: { formatoHospId: formatoId },
    });

    if (existente) {
      return this.prisma.resumenIngreso.update({
        where: { id: existente.id },
        data: processed,
      });
    }

    return this.prisma.resumenIngreso.create({
      data: { formatoHospId: formatoId, ...processed },
    });
  }

  async getOrdenesMedicas(formatoId: number) {
    return this.prisma.ordenMedica.findMany({
      where: { formatoHospId: formatoId },
      orderBy: { fecha: 'desc' },
    });
  }

  async addOrdenMedica(formatoId: number, payload: any) {
    const processed = this.parseFechaHora(payload);
    if (!processed.fecha || !processed.hora) {
      throw new BadRequestException('fecha y hora son requeridos');
    }

    return this.prisma.ordenMedica.create({
      data: {
        formatoHospId: formatoId,
        ...processed,
      },
    });
  }

  async updateOrdenMedica(id: number, payload: any) {
    const processed = this.parseFechaHora(payload);
    return this.prisma.ordenMedica.update({
      where: { id },
      data: processed,
    });
  }

  async deleteOrdenMedica(id: number) {
    await this.prisma.ordenMedica.delete({ where: { id } });
  }

  async addEvolucionMedica(formatoId: number, payload: any) {
    const processed = this.parseFechaHora(payload);
    if (!processed.fecha || !processed.hora) {
      throw new BadRequestException('fecha y hora son requeridos');
    }

    return this.prisma.evolucionMedica.create({
      data: {
        formatoHospId: formatoId,
        ...processed,
      },
    });
  }

  async updateEvolucionMedica(id: number, payload: any) {
    const processed = this.parseFechaHora(payload);
    return this.prisma.evolucionMedica.update({
      where: { id },
      data: processed,
    });
  }

  async deleteEvolucionMedica(id: number) {
    await this.prisma.evolucionMedica.delete({ where: { id } });
  }
}
