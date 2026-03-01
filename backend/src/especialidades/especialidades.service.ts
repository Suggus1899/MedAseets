import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class EspecialidadesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.especialidadMedica.findMany({
      orderBy: { nombre: 'asc' },
    });
  }

  async findOne(id: string) {
    const especialidad = await this.prisma.especialidadMedica.findUnique({
      where: { id },
    });
    if (!especialidad) {
      throw new NotFoundException('Especialidad no encontrada');
    }
    return especialidad;
  }
}
