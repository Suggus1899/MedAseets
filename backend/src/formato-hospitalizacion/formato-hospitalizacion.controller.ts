import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { FormatoHospitalizacionService } from './formato-hospitalizacion.service';

@ApiTags('formato-hospitalizacion')
@Controller('formato-hospitalizacion')
export class FormatoHospitalizacionController {
  constructor(private readonly formatoHospitalizacionService: FormatoHospitalizacionService) {}

  @Get('admision/:admisionId')
  @ApiOperation({ summary: 'Obtener formato por admisión' })
  findByAdmision(@Param('admisionId') admisionId: string) {
    return this.formatoHospitalizacionService.findByAdmision(Number(admisionId));
  }

  @Post()
  @ApiOperation({ summary: 'Crear formato de hospitalización' })
  create(@Body() payload: any) {
    return this.formatoHospitalizacionService.createFormato(payload);
  }

  @Post(':id/signos-vitales')
  @ApiOperation({ summary: 'Agregar signos vitales' })
  addSignosVitales(@Param('id') id: string, @Body() payload: any) {
    return this.formatoHospitalizacionService.addSignosVitales(Number(id), payload);
  }

  @Put('signos-vitales/:id')
  @ApiOperation({ summary: 'Actualizar signos vitales' })
  updateSignosVitales(@Param('id') id: string, @Body() payload: any) {
    return this.formatoHospitalizacionService.updateSignosVitales(Number(id), payload);
  }

  @Delete('signos-vitales/:id')
  @ApiOperation({ summary: 'Eliminar signos vitales' })
  deleteSignosVitales(@Param('id') id: string) {
    return this.formatoHospitalizacionService.deleteSignosVitales(Number(id));
  }

  @Post(':id/laboratorio')
  @ApiOperation({ summary: 'Agregar laboratorio' })
  addLaboratorio(@Param('id') id: string, @Body() payload: any) {
    return this.formatoHospitalizacionService.addLaboratorio(Number(id), payload);
  }

  @Delete('laboratorio/:id')
  @ApiOperation({ summary: 'Eliminar laboratorio' })
  deleteLaboratorio(@Param('id') id: string) {
    return this.formatoHospitalizacionService.deleteLaboratorio(Number(id));
  }

  @Post(':id/estudio-especial')
  @ApiOperation({ summary: 'Agregar estudio especial' })
  addEstudioEspecial(@Param('id') id: string, @Body() payload: any) {
    return this.formatoHospitalizacionService.addEstudioEspecial(Number(id), payload);
  }

  @Delete('estudio-especial/:id')
  @ApiOperation({ summary: 'Eliminar estudio especial' })
  deleteEstudioEspecial(@Param('id') id: string) {
    return this.formatoHospitalizacionService.deleteEstudioEspecial(Number(id));
  }

  @Post(':id/electrocardiograma')
  @ApiOperation({ summary: 'Agregar electrocardiograma' })
  addElectrocardiograma(@Param('id') id: string, @Body() payload: any) {
    return this.formatoHospitalizacionService.addElectrocardiograma(Number(id), payload);
  }

  @Put('electrocardiograma/:id')
  @ApiOperation({ summary: 'Actualizar electrocardiograma' })
  updateElectrocardiograma(@Param('id') id: string, @Body() payload: any) {
    return this.formatoHospitalizacionService.updateElectrocardiograma(Number(id), payload);
  }

  @Delete('electrocardiograma/:id')
  @ApiOperation({ summary: 'Eliminar electrocardiograma' })
  deleteElectrocardiograma(@Param('id') id: string) {
    return this.formatoHospitalizacionService.deleteElectrocardiograma(Number(id));
  }

  @Put(':id/antecedentes-detallados')
  @ApiOperation({ summary: 'Actualizar antecedentes detallados' })
  updateAntecedentes(@Param('id') id: string, @Body() payload: any) {
    return this.formatoHospitalizacionService.updateAntecedentesDetallados(Number(id), payload);
  }

  @Put(':id/examen-funcional')
  @ApiOperation({ summary: 'Actualizar examen funcional' })
  updateExamenFuncional(@Param('id') id: string, @Body() payload: any) {
    return this.formatoHospitalizacionService.updateExamenFuncional(Number(id), payload);
  }

  @Put(':id/examen-fisico-completo')
  @ApiOperation({ summary: 'Actualizar examen físico completo' })
  updateExamenFisicoCompleto(@Param('id') id: string, @Body() payload: any) {
    return this.formatoHospitalizacionService.updateExamenFisicoCompleto(Number(id), payload);
  }

  @Put(':id/resumen-ingreso')
  @ApiOperation({ summary: 'Actualizar resumen de ingreso' })
  updateResumenIngreso(@Param('id') id: string, @Body() payload: any) {
    return this.formatoHospitalizacionService.updateResumenIngreso(Number(id), payload);
  }

  @Get(':id/ordenes-medicas')
  @ApiOperation({ summary: 'Obtener órdenes médicas' })
  getOrdenesMedicas(@Param('id') id: string) {
    return this.formatoHospitalizacionService.getOrdenesMedicas(Number(id));
  }

  @Post(':id/orden-medica')
  @ApiOperation({ summary: 'Agregar orden médica' })
  addOrdenMedica(@Param('id') id: string, @Body() payload: any) {
    return this.formatoHospitalizacionService.addOrdenMedica(Number(id), payload);
  }

  @Put('orden-medica/:id')
  @ApiOperation({ summary: 'Actualizar orden médica' })
  updateOrdenMedica(@Param('id') id: string, @Body() payload: any) {
    return this.formatoHospitalizacionService.updateOrdenMedica(Number(id), payload);
  }

  @Delete('orden-medica/:id')
  @ApiOperation({ summary: 'Eliminar orden médica' })
  deleteOrdenMedica(@Param('id') id: string) {
    return this.formatoHospitalizacionService.deleteOrdenMedica(Number(id));
  }

  @Post(':id/evolucion-medica')
  @ApiOperation({ summary: 'Agregar evolución médica' })
  addEvolucionMedica(@Param('id') id: string, @Body() payload: any) {
    return this.formatoHospitalizacionService.addEvolucionMedica(Number(id), payload);
  }

  @Put('evolucion-medica/:id')
  @ApiOperation({ summary: 'Actualizar evolución médica' })
  updateEvolucionMedica(@Param('id') id: string, @Body() payload: any) {
    return this.formatoHospitalizacionService.updateEvolucionMedica(Number(id), payload);
  }

  @Delete('evolucion-medica/:id')
  @ApiOperation({ summary: 'Eliminar evolución médica' })
  deleteEvolucionMedica(@Param('id') id: string) {
    return this.formatoHospitalizacionService.deleteEvolucionMedica(Number(id));
  }
}
