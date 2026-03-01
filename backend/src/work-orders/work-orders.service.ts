import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import {
  CreateChecklistItemDto,
  CreateWorkOrderDocumentDto,
  CreateWorkOrderDto,
  UpdateChecklistItemDto,
  UpdateWorkOrderDto,
} from './dto';

@Injectable()
export class WorkOrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateWorkOrderDto) {
    return this.prisma.workOrder.create({
      data: {
        ...dto,
        scheduledDate: new Date(dto.scheduledDate),
        startedAt: dto.startedAt ? new Date(dto.startedAt) : undefined,
        completedAt: dto.completedAt ? new Date(dto.completedAt) : undefined,
      },
      include: { asset: true, assignedTo: true },
    });
  }

  async findAll(query: {
    status?: string;
    priority?: string;
    type?: string;
    search?: string;
    assignedToId?: string;
  }) {
    const { status, priority, type, search, assignedToId } = query;
    return this.prisma.workOrder.findMany({
      where: {
        status: status as any,
        priority: priority as any,
        type: type as any,
        assignedToId: assignedToId || undefined,
        OR: search
          ? [
              { code: { contains: search, mode: 'insensitive' } },
              { title: { contains: search, mode: 'insensitive' } },
              { asset: { name: { contains: search, mode: 'insensitive' } } },
            ]
          : undefined,
      },
      include: { asset: true, assignedTo: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const workOrder = await this.prisma.workOrder.findUnique({
      where: { id },
      include: {
        asset: true,
        assignedTo: true,
        checklistItems: true,
        documents: true,
        spareParts: { include: { sparePart: true } },
      },
    });
    if (!workOrder) {
      throw new NotFoundException('OT no encontrada');
    }
    return workOrder;
  }

  async update(id: string, dto: UpdateWorkOrderDto) {
    await this.findOne(id);
    return this.prisma.workOrder.update({
      where: { id },
      data: {
        ...dto,
        scheduledDate: dto.scheduledDate ? new Date(dto.scheduledDate) : undefined,
        startedAt: dto.startedAt ? new Date(dto.startedAt) : undefined,
        completedAt: dto.completedAt ? new Date(dto.completedAt) : undefined,
      },
      include: { asset: true, assignedTo: true },
    });
  }

  async listChecklist(workOrderId: string) {
    await this.findOne(workOrderId);
    return this.prisma.workOrderChecklistItem.findMany({
      where: { workOrderId },
      orderBy: { order: 'asc' },
    });
  }

  async addChecklistItem(workOrderId: string, dto: CreateChecklistItemDto) {
    await this.findOne(workOrderId);
    const order = dto.order ?? (await this.getNextChecklistOrder(workOrderId));
    return this.prisma.workOrderChecklistItem.create({
      data: {
        description: dto.description,
        isCompleted: dto.isCompleted ?? false,
        order,
        workOrderId,
      },
    });
  }

  async updateChecklistItem(workOrderId: string, itemId: string, dto: UpdateChecklistItemDto) {
    await this.findChecklistItem(workOrderId, itemId);
    return this.prisma.workOrderChecklistItem.update({
      where: { id: itemId },
      data: {
        description: dto.description,
        isCompleted: dto.isCompleted,
        order: dto.order,
      },
    });
  }

  async removeChecklistItem(workOrderId: string, itemId: string) {
    await this.findChecklistItem(workOrderId, itemId);
    return this.prisma.workOrderChecklistItem.delete({ where: { id: itemId } });
  }

  async addDocument(workOrderId: string, dto: CreateWorkOrderDocumentDto) {
    await this.findOne(workOrderId);
    return this.prisma.workOrderDocument.create({
      data: {
        workOrderId,
        fileName: dto.fileName,
        fileUrl: dto.fileUrl,
        fileType: dto.fileType,
        description: dto.description,
      },
    });
  }

  async removeDocument(workOrderId: string, documentId: string) {
    await this.findWorkOrderDocument(workOrderId, documentId);
    return this.prisma.workOrderDocument.delete({ where: { id: documentId } });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.workOrder.delete({ where: { id } });
  }

  private async findChecklistItem(workOrderId: string, itemId: string) {
    const item = await this.prisma.workOrderChecklistItem.findFirst({
      where: { id: itemId, workOrderId },
    });
    if (!item) {
      throw new NotFoundException('Item de checklist no encontrado');
    }
    return item;
  }

  private async findWorkOrderDocument(workOrderId: string, documentId: string) {
    const document = await this.prisma.workOrderDocument.findFirst({
      where: { id: documentId, workOrderId },
    });
    if (!document) {
      throw new NotFoundException('Documento no encontrado');
    }
    return document;
  }

  private async getNextChecklistOrder(workOrderId: string) {
    const lastItem = await this.prisma.workOrderChecklistItem.findFirst({
      where: { workOrderId },
      orderBy: { order: 'desc' },
    });
    return lastItem ? lastItem.order + 1 : 1;
  }
}
