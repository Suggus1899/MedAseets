import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { PatientsService } from './patients.service';
import { CreatePacienteDto } from '../pacientes/dto/create-paciente.dto';
import { UpdatePacienteDto } from '../pacientes/dto/update-paciente.dto';

@ApiTags('patients')
@Controller('patients')
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Post()
  @ApiOperation({ summary: 'Crear paciente (alias)' })
  create(@Body() dto: CreatePacienteDto) {
    return this.patientsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar pacientes (alias)' })
  findAll(
    @Query('search') search?: string,
    @Query('estado') estado?: string,
    @Query('tipo') tipo?: string,
  ) {
    return this.patientsService.findAll({ search, estado, tipo });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de paciente (alias)' })
  findOne(@Param('id') id: string) {
    return this.patientsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar paciente (alias)' })
  update(@Param('id') id: string, @Body() dto: UpdatePacienteDto) {
    return this.patientsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar paciente' })
  remove(@Param('id') id: string) {
    return this.patientsService.remove(id);
  }
}
