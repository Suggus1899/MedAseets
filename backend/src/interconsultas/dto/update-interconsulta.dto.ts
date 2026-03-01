import { PartialType } from '@nestjs/swagger';
import { CreateInterconsultaDto } from './create-interconsulta.dto';

export class UpdateInterconsultaDto extends PartialType(CreateInterconsultaDto) {}
