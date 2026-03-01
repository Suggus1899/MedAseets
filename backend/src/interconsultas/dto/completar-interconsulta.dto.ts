import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CompletarInterconsultaDto {
  @ApiProperty()
  @IsString()
  respuestaInterconsulta: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  recomendaciones?: string;
}
