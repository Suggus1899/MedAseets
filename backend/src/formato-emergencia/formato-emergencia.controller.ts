import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { FormatoEmergenciaService } from './formato-emergencia.service';

@ApiTags('formato-emergencia')
@Controller('formato-emergencia')
export class FormatoEmergenciaController {
  constructor(private readonly formatoEmergenciaService: FormatoEmergenciaService) {}

  @Post()
  @ApiOperation({ summary: 'Crear o actualizar formato de emergencia' })
  createOrUpdate(@Body() payload: any) {
    return this.formatoEmergenciaService.createOrUpdate(payload);
  }

  @Get(':admisionId')
  @ApiOperation({ summary: 'Obtener formato de emergencia por admisión' })
  findByAdmision(@Param('admisionId') admisionId: string) {
    return this.formatoEmergenciaService.findByAdmision(Number(admisionId));
  }
}
