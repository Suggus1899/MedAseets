import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { EncuentrosService } from './encuentros.service';
import { CreateEncuentroDto } from './dto/create-encuentro.dto';
import { UpdateEncuentroDto } from './dto/update-encuentro.dto';
import { CrearEncuentroDesdeCitaDto } from './dto/crear-encuentro-desde-cita.dto';

@ApiTags('encuentros')
@Controller('encuentros')
export class EncuentrosController {
  constructor(private readonly encuentrosService: EncuentrosService) {}

  @Post()
  @ApiOperation({ summary: 'Crear encuentro' })
  create(@Body() dto: CreateEncuentroDto) {
    return this.encuentrosService.create(dto);
  }

  @Post('desde-cita')
  @ApiOperation({ summary: 'Crear encuentro desde cita' })
  createFromCita(@Body() dto: CrearEncuentroDesdeCitaDto) {
    return this.encuentrosService.createFromCita(dto);
  }

  @Get('paciente/:pacienteId')
  @ApiOperation({ summary: 'Encuentros por paciente' })
  findByPaciente(@Param('pacienteId') pacienteId: string) {
    return this.encuentrosService.findByPaciente(Number(pacienteId));
  }

  @Get('hoy')
  @ApiOperation({ summary: 'Encuentros del día' })
  findHoy() {
    return this.encuentrosService.findHoy();
  }

  @Get('tipo/:tipo')
  @ApiOperation({ summary: 'Encuentros por tipo' })
  findByTipo(@Param('tipo') tipo: string) {
    return this.encuentrosService.findByTipo(tipo);
  }

  @Get()
  @ApiOperation({ summary: 'Listar encuentros' })
  findAll(@Query('pacienteId') pacienteId?: string, @Query('tipo') tipo?: string) {
    return this.encuentrosService.findAll({ pacienteId, tipo });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de encuentro' })
  findOne(@Param('id') id: string) {
    return this.encuentrosService.findOne(Number(id));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar encuentro' })
  update(@Param('id') id: string, @Body() dto: UpdateEncuentroDto) {
    return this.encuentrosService.update(Number(id), dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar encuentro' })
  remove(@Param('id') id: string) {
    return this.encuentrosService.remove(Number(id));
  }
}
