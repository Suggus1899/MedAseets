import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ClinicalRecordsService } from './clinical-records.service';
import { CreateClinicalEntryDto } from './dto/create-clinical-entry.dto';

@ApiTags('clinical-records')
@Controller('pacientes/:pacienteId/records')
export class ClinicalRecordsController {
  constructor(private readonly clinicalRecordsService: ClinicalRecordsService) {}

  @Post()
  @ApiOperation({ summary: 'Crear entrada clínica por paciente' })
  create(@Param('pacienteId') pacienteId: string, @Body() dto: CreateClinicalEntryDto) {
    return this.clinicalRecordsService.create(Number(pacienteId), dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar historial clínico por paciente' })
  findAll(@Param('pacienteId') pacienteId: string) {
    return this.clinicalRecordsService.findByPatient(Number(pacienteId));
  }
}
