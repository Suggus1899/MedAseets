import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CompletarCitaDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notas?: string;
}
