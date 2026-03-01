import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { PersonalAutorizadoService } from './personal-autorizado.service';
import { CreatePersonalAutorizadoDto } from './dto/create-personal-autorizado.dto';
import { UpdatePersonalAutorizadoDto } from './dto/update-personal-autorizado.dto';

@ApiTags('personal-autorizado')
@Controller('personal-autorizado')
export class PersonalAutorizadoController {
  constructor(private readonly personalAutorizadoService: PersonalAutorizadoService) {}

  @Post()
  @ApiOperation({ summary: 'Crear personal autorizado' })
  create(@Body() dto: CreatePersonalAutorizadoDto) {
    return this.personalAutorizadoService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar personal autorizado' })
  findAll(
    @Query('search') search?: string,
    @Query('estado') estado?: string,
    @Query('rol') rol?: string,
  ) {
    return this.personalAutorizadoService.findAll({ search, estado, rol });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de personal autorizado' })
  findOne(@Param('id') id: string) {
    return this.personalAutorizadoService.findOne(Number(id));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar personal autorizado' })
  update(@Param('id') id: string, @Body() dto: UpdatePersonalAutorizadoDto) {
    return this.personalAutorizadoService.update(Number(id), dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar personal autorizado' })
  remove(@Param('id') id: string) {
    return this.personalAutorizadoService.remove(Number(id));
  }
}
