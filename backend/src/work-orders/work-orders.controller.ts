import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { WorkOrdersService } from './work-orders.service';
import {
  CreateChecklistItemDto,
  CreateWorkOrderDocumentDto,
  CreateWorkOrderDto,
  UpdateChecklistItemDto,
  UpdateWorkOrderDto,
} from './dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../common/enums/prisma.enums';

@ApiTags('work-orders')
@Controller('work-orders')
@Roles(UserRole.ADMIN, UserRole.BIOMEDICAL_MANAGER, UserRole.TECHNICIAN)
export class WorkOrdersController {
  constructor(private readonly workOrdersService: WorkOrdersService) {}

  @Post()
  @ApiOperation({ summary: 'Crear orden de trabajo' })
  create(@Body() dto: CreateWorkOrderDto) {
    return this.workOrdersService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar órdenes de trabajo' })
  findAll(
    @Query('status') status?: string,
    @Query('priority') priority?: string,
    @Query('type') type?: string,
    @Query('assignedToId') assignedToId?: string,
    @Query('search') search?: string,
  ) {
    return this.workOrdersService.findAll({ status, priority, type, assignedToId, search });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de orden de trabajo' })
  findOne(@Param('id') id: string) {
    return this.workOrdersService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar orden de trabajo' })
  update(@Param('id') id: string, @Body() dto: UpdateWorkOrderDto) {
    return this.workOrdersService.update(id, dto);
  }

  @Get(':id/checklist')
  @ApiOperation({ summary: 'Listar checklist de OT' })
  listChecklist(@Param('id') id: string) {
    return this.workOrdersService.listChecklist(id);
  }

  @Post(':id/checklist')
  @ApiOperation({ summary: 'Agregar item al checklist de OT' })
  addChecklistItem(@Param('id') id: string, @Body() dto: CreateChecklistItemDto) {
    return this.workOrdersService.addChecklistItem(id, dto);
  }

  @Patch(':id/checklist/:itemId')
  @ApiOperation({ summary: 'Actualizar item del checklist de OT' })
  updateChecklistItem(
    @Param('id') id: string,
    @Param('itemId') itemId: string,
    @Body() dto: UpdateChecklistItemDto,
  ) {
    return this.workOrdersService.updateChecklistItem(id, itemId, dto);
  }

  @Delete(':id/checklist/:itemId')
  @ApiOperation({ summary: 'Eliminar item del checklist de OT' })
  removeChecklistItem(@Param('id') id: string, @Param('itemId') itemId: string) {
    return this.workOrdersService.removeChecklistItem(id, itemId);
  }

  @Post(':id/documents')
  @ApiOperation({ summary: 'Agregar documento/evidencia a la OT' })
  addDocument(@Param('id') id: string, @Body() dto: CreateWorkOrderDocumentDto) {
    return this.workOrdersService.addDocument(id, dto);
  }

  @Delete(':id/documents/:documentId')
  @ApiOperation({ summary: 'Eliminar documento/evidencia de la OT' })
  removeDocument(@Param('id') id: string, @Param('documentId') documentId: string) {
    return this.workOrdersService.removeDocument(id, documentId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar orden de trabajo' })
  remove(@Param('id') id: string) {
    return this.workOrdersService.remove(id);
  }
}
