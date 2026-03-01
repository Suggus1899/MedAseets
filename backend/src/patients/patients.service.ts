import { Injectable } from '@nestjs/common';
import { PacientesService } from '../pacientes/pacientes.service';
import { CreatePacienteDto } from '../pacientes/dto/create-paciente.dto';
import { UpdatePacienteDto } from '../pacientes/dto/update-paciente.dto';

@Injectable()
export class PatientsService {
  constructor(private readonly pacientesService: PacientesService) {}

  async create(dto: CreatePacienteDto) {
    return this.pacientesService.create(dto);
  }

  async findAll(query: { search?: string; estado?: string; tipo?: string }) {
    return this.pacientesService.findAll(query);
  }

  async findOne(id: string) {
    return this.pacientesService.findOne(Number(id));
  }

  async update(id: string, dto: UpdatePacienteDto) {
    return this.pacientesService.update(Number(id), dto);
  }

  async remove(id: string) {
    return this.pacientesService.remove(Number(id));
  }
}
