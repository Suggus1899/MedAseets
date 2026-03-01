import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SparePartsService } from './spare-parts.service';
import { CreateSparePartDto } from './dto/create-spare-part.dto';
import { UpdateSparePartDto } from './dto/update-spare-part.dto';
import { CreateSparePartMovementDto } from './dto/create-spare-part-movement.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../common/enums/prisma.enums';

@ApiTags('spare-parts')
@Controller('spare-parts')
@Roles(UserRole.ADMIN, UserRole.BIOMEDICAL_MANAGER)
export class SparePartsController {
  constructor(private readonly sparePartsService: SparePartsService) {}

  @Post()
  @ApiOperation({ summary: 'Crear repuesto' })
  create(@Body() dto: CreateSparePartDto) {
    return this.sparePartsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar repuestos' })
  findAll(
    @Query('search') search?: string,
    @Query('location') location?: string,
    @Query('status') status?: string,
  ) {
    return this.sparePartsService.findAll({ search, location, status });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de repuesto' })
  findOne(@Param('id') id: string) {
    return this.sparePartsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar repuesto' })
  update(@Param('id') id: string, @Body() dto: UpdateSparePartDto) {
    return this.sparePartsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar repuesto' })
  remove(@Param('id') id: string) {
    return this.sparePartsService.remove(id);
  }

  @Post(':id/movements')
  @ApiOperation({ summary: 'Registrar movimiento de repuesto' })
  addMovement(@Param('id') id: string, @Body() dto: CreateSparePartMovementDto) {
    return this.sparePartsService.addMovement(id, dto);
  }
}
