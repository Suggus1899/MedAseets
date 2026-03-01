import { PartialType } from '@nestjs/swagger';
import { CreatePersonalAutorizadoDto } from './create-personal-autorizado.dto';

export class UpdatePersonalAutorizadoDto extends PartialType(CreatePersonalAutorizadoDto) {}
