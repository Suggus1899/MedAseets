import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { DeviceCatalogService } from './device-catalog.service';
import { CreateDeviceCatalogDto } from './dto/create-device-catalog.dto';
import { UpdateDeviceCatalogDto } from './dto/update-device-catalog.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../common/enums/prisma.enums';

@ApiTags('device-catalog')
@Controller('device-catalog')
@Roles(UserRole.ADMIN, UserRole.BIOMEDICAL_MANAGER)
export class DeviceCatalogController {
  constructor(private readonly deviceCatalogService: DeviceCatalogService) {}

  @Post()
  @ApiOperation({ summary: 'Crear dispositivo en catálogo' })
  create(@Body() dto: CreateDeviceCatalogDto) {
    return this.deviceCatalogService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar catálogo de dispositivos' })
  findAll(
    @Query('search') search?: string,
    @Query('category') category?: string,
    @Query('riskClass') riskClass?: string,
  ) {
    return this.deviceCatalogService.findAll({ search, category, riskClass });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de dispositivo en catálogo' })
  findOne(@Param('id') id: string) {
    return this.deviceCatalogService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar dispositivo en catálogo' })
  update(@Param('id') id: string, @Body() dto: UpdateDeviceCatalogDto) {
    return this.deviceCatalogService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar dispositivo del catálogo' })
  remove(@Param('id') id: string) {
    return this.deviceCatalogService.remove(id);
  }
}
