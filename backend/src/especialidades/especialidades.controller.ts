import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { EspecialidadesService } from './especialidades.service';

@ApiTags('especialidades')
@Controller('especialidades')
export class EspecialidadesController {
  constructor(private readonly especialidadesService: EspecialidadesService) {}

  @Get()
  @ApiOperation({ summary: 'Listar especialidades médicas' })
  findAll() {
    return this.especialidadesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de especialidad médica' })
  findOne(@Param('id') id: string) {
    return this.especialidadesService.findOne(id);
  }
}
