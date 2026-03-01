import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { MovementType, SparePartStatus } from '../common/enums/prisma.enums';
import { PrismaService } from '../common/prisma/prisma.service';
import { CreateSparePartDto } from './dto/create-spare-part.dto';
import { UpdateSparePartDto } from './dto/update-spare-part.dto';
import { CreateSparePartMovementDto } from './dto/create-spare-part-movement.dto';

@Injectable()
export class SparePartsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateSparePartDto) {
    return this.prisma.sparePart.create({
      data: dto,
    });
  }

  async findAll(query: { search?: string; location?: string; status?: string }) {
    const { search, location, status } = query;
    return this.prisma.sparePart.findMany({
      where: {
        status: status as any,
        location: location ? { contains: location, mode: 'insensitive' } : undefined,
        OR: search
          ? [
              { name: { contains: search, mode: 'insensitive' } },
              { code: { contains: search, mode: 'insensitive' } },
            ]
          : undefined,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const part = await this.prisma.sparePart.findUnique({
      where: { id },
      include: { movements: true },
    });
    if (!part) {
      throw new NotFoundException('Repuesto no encontrado');
    }
    return part;
  }

  async update(id: string, dto: UpdateSparePartDto) {
    await this.findOne(id);
    return this.prisma.sparePart.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.sparePart.delete({ where: { id } });
  }

  async addMovement(sparePartId: string, dto: CreateSparePartMovementDto) {
    const part = await this.findOne(sparePartId);

    const delta = dto.type === MovementType.IN ? dto.quantity : -dto.quantity;
    const newStock = part.stockQuantity + delta;
    if (newStock < 0) {
      throw new BadRequestException('Stock insuficiente para el movimiento');
    }

    const newStatus = this.resolveStatus(newStock, part.minStockLevel);

    return this.prisma.$transaction(async (tx) => {
      const movement = await tx.sparePartMovement.create({
        data: {
          ...dto,
          sparePartId,
        },
      });

      const updated = await tx.sparePart.update({
        where: { id: sparePartId },
        data: {
          stockQuantity: newStock,
          status: newStatus,
        },
      });

      return { movement, sparePart: updated };
    });
  }

  private resolveStatus(stock: number, min: number) {
    if (stock === 0) {
      return SparePartStatus.OUT_OF_STOCK;
    }
    if (stock <= min) {
      return SparePartStatus.LOW_STOCK;
    }
    return SparePartStatus.IN_STOCK;
  }
}
