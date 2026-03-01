import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateClinicalEntryDto } from './dto/create-clinical-entry.dto';

@Injectable()
export class ClinicalRecordsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(patientId: number, dto: CreateClinicalEntryDto) {
    await this.ensurePatient(patientId);
    return this.prisma.clinicalRecordEntry.create({
      data: {
        patientId,
        shift: dto.shift,
        entryType: dto.entryType,
        notes: dto.notes,
        authorId: dto.authorId,
      },
      include: { author: true },
    });
  }

  async findByPatient(patientId: number) {
    await this.ensurePatient(patientId);
    return this.prisma.clinicalRecordEntry.findMany({
      where: { patientId },
      include: { author: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  private async ensurePatient(patientId: number) {
    const patient = await this.prisma.paciente.findUnique({ where: { id: patientId } });
    if (!patient) {
      throw new NotFoundException('Paciente no encontrado');
    }
  }
}
