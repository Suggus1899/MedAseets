import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CitasService } from './citas.service';
import { CreateCitaDto } from './dto/create-cita.dto';
import { UpdateCitaDto } from './dto/update-cita.dto';
import { CancelarCitaDto } from './dto/cancelar-cita.dto';
import { CompletarCitaDto } from './dto/completar-cita.dto';

@ApiTags('citas')
@Controller('citas')
export class CitasController {
  constructor(private readonly citasService: CitasService) {}

  @Post()
  @ApiOperation({ summary: 'Crear cita' })
  create(@Body() dto: CreateCitaDto) {
    return this.citasService.create(dto);
  }

  @Get('paciente/:pacienteId')
  @ApiOperation({ summary: 'Citas por paciente' })
  findByPaciente(@Param('pacienteId') pacienteId: string, @Query('estado') estado?: string) {
    return this.citasService.findByPaciente(Number(pacienteId), estado);
  }

  @Get('medico/:medicoId')
  @ApiOperation({ summary: 'Citas por médico' })
  findByMedico(
    @Param('medicoId') medicoId: string,
    @Query('estado') estado?: string,
    @Query('fecha') fecha?: string,
  ) {
    return this.citasService.findByMedico(Number(medicoId), estado, fecha);
  }

  @Get('lista/proximas')
  @ApiOperation({ summary: 'Listar citas próximas' })
  listProximas(@Query('dias') dias?: string, @Query('especialidad') especialidad?: string) {
    return this.citasService.listarProximas(dias, especialidad);
  }

  @Get('especialidades')
  @ApiOperation({ summary: 'Obtener especialidades disponibles' })
  listEspecialidades() {
    return this.citasService.listEspecialidades();
  }

  @Get('medico/:medicoId/hoy')
  @ApiOperation({ summary: 'Citas de hoy por médico' })
  findHoyByMedico(@Param('medicoId') medicoId: string) {
    return this.citasService.findHoyByMedico(Number(medicoId));
  }

  @Get()
  @ApiOperation({ summary: 'Listar citas' })
  findAll(@Query('pacienteId') pacienteId?: string, @Query('estado') estado?: string) {
    return this.citasService.findAll({ pacienteId, estado });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de cita' })
  findOne(@Param('id') id: string) {
    return this.citasService.findOne(Number(id));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar cita' })
  update(@Param('id') id: string, @Body() dto: UpdateCitaDto) {
    return this.citasService.update(Number(id), dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Actualizar cita (PUT)' })
  updatePut(@Param('id') id: string, @Body() dto: UpdateCitaDto) {
    return this.citasService.update(Number(id), dto);
  }

  @Patch(':id/cancelar')
  @ApiOperation({ summary: 'Cancelar cita' })
  cancelar(@Param('id') id: string, @Body() dto: CancelarCitaDto) {
    return this.citasService.cancelar(Number(id), dto);
  }

  @Patch(':id/iniciar')
  @ApiOperation({ summary: 'Iniciar cita' })
  iniciar(@Param('id') id: string) {
    return this.citasService.iniciar(Number(id));
  }

  @Patch(':id/completar')
  @ApiOperation({ summary: 'Completar cita' })
  completar(@Param('id') id: string, @Body() dto: CompletarCitaDto) {
    return this.citasService.completar(Number(id), dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar cita' })
  remove(@Param('id') id: string) {
    return this.citasService.remove(Number(id));
  }
}
