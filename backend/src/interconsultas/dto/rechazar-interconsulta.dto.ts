import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class RechazarInterconsultaDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  motivoRechazo?: string;
}
