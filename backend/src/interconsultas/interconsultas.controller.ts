import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { InterconsultasService } from './interconsultas.service';
import { CreateInterconsultaDto } from './dto/create-interconsulta.dto';
import { UpdateInterconsultaDto } from './dto/update-interconsulta.dto';
import { AceptarInterconsultaDto } from './dto/aceptar-interconsulta.dto';
import { CompletarInterconsultaDto } from './dto/completar-interconsulta.dto';
import { RechazarInterconsultaDto } from './dto/rechazar-interconsulta.dto';

@ApiTags('interconsultas')
@Controller('interconsultas')
export class InterconsultasController {
  constructor(private readonly interconsultasService: InterconsultasService) {}

  @Post()
  @ApiOperation({ summary: 'Crear interconsulta' })
  create(@Body() dto: CreateInterconsultaDto) {
    return this.interconsultasService.create(dto);
  }

  @Get('especialidades')
  @ApiOperation({ summary: 'Listar especialidades disponibles para interconsultas' })
  listEspecialidades() {
    return this.interconsultasService.listEspecialidades();
  }

  @Get('medicos/:especialidad')
  @ApiOperation({ summary: 'Listar médicos por especialidad' })
  findMedicosByEspecialidad(@Param('especialidad') especialidad: string) {
    return this.interconsultasService.findMedicosByEspecialidad(especialidad);
  }

  @Get('pendientes/:especialidad')
  @ApiOperation({ summary: 'Interconsultas pendientes por especialidad' })
  findPendientes(@Param('especialidad') especialidad: string) {
    return this.interconsultasService.findPendientes(especialidad);
  }

  @Get('recibidas/:medicoId')
  @ApiOperation({ summary: 'Interconsultas recibidas por médico' })
  findRecibidas(@Param('medicoId') medicoId: string, @Query('estado') estado?: string) {
    return this.interconsultasService.findRecibidas(Number(medicoId), estado);
  }

  @Get('enviadas/:medicoId')
  @ApiOperation({ summary: 'Interconsultas enviadas por médico' })
  findEnviadas(@Param('medicoId') medicoId: string) {
    return this.interconsultasService.findEnviadas(Number(medicoId));
  }

  @Get('paciente/:pacienteId')
  @ApiOperation({ summary: 'Interconsultas por paciente' })
  findByPaciente(@Param('pacienteId') pacienteId: string) {
    return this.interconsultasService.findByPaciente(Number(pacienteId));
  }

  @Get(':id/detalle')
  @ApiOperation({ summary: 'Detalle de interconsulta con historial' })
  findDetalle(@Param('id') id: string) {
    return this.interconsultasService.findDetalle(Number(id));
  }

  @Get()
  @ApiOperation({ summary: 'Listar interconsultas' })
  findAll(@Query('pacienteId') pacienteId?: string, @Query('estado') estado?: string) {
    return this.interconsultasService.findAll({ pacienteId, estado });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de interconsulta' })
  findOne(@Param('id') id: string) {
    return this.interconsultasService.findOne(Number(id));
  }

  @Patch(':id/aceptar')
  @ApiOperation({ summary: 'Aceptar interconsulta' })
  aceptar(@Param('id') id: string, @Body() dto: AceptarInterconsultaDto) {
    return this.interconsultasService.aceptar(Number(id), dto);
  }

  @Patch(':id/completar')
  @ApiOperation({ summary: 'Completar interconsulta' })
  completar(@Param('id') id: string, @Body() dto: CompletarInterconsultaDto) {
    return this.interconsultasService.completar(Number(id), dto);
  }

  @Patch(':id/rechazar')
  @ApiOperation({ summary: 'Rechazar interconsulta' })
  rechazar(@Param('id') id: string, @Body() dto: RechazarInterconsultaDto) {
    return this.interconsultasService.rechazar(Number(id), dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar interconsulta' })
  update(@Param('id') id: string, @Body() dto: UpdateInterconsultaDto) {
    return this.interconsultasService.update(Number(id), dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar interconsulta' })
  remove(@Param('id') id: string) {
    return this.interconsultasService.remove(Number(id));
  }
}
