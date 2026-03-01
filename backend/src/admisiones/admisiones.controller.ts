import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdmisionesService } from './admisiones.service';
import { CreateAdmisionDto } from './dto/create-admision.dto';
import { UpdateAdmisionDto } from './dto/update-admision.dto';

@ApiTags('admisiones')
@Controller('admisiones')
export class AdmisionesController {
  constructor(private readonly admisionesService: AdmisionesService) {}

  @Post()
  @ApiOperation({ summary: 'Crear admisión' })
  create(@Body() dto: CreateAdmisionDto) {
    return this.admisionesService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar admisiones' })
  findAll(@Query('pacienteId') pacienteId?: string, @Query('estado') estado?: string) {
    return this.admisionesService.findAll({ pacienteId, estado });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de admisión' })
  findOne(@Param('id') id: string) {
    return this.admisionesService.findOne(Number(id));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar admisión' })
  update(@Param('id') id: string, @Body() dto: UpdateAdmisionDto) {
    return this.admisionesService.update(Number(id), dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar admisión' })
  remove(@Param('id') id: string) {
    return this.admisionesService.remove(Number(id));
  }
}
