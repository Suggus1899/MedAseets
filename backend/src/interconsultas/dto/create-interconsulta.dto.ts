import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateInterconsultaDto {
  @ApiProperty()
  pacienteId: number;

  @ApiPropertyOptional()
  @IsOptional()
  admisionId?: number;

  @ApiProperty()
  medicoSolicitanteId: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  especialidadOrigen?: string;

  @ApiProperty()
  @IsString()
  especialidadDestino: string;

  @ApiPropertyOptional()
  @IsOptional()
  medicoDestinoId?: number;

  @ApiProperty()
  @IsString()
  motivoInterconsulta: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  resumenClinico?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  preguntaEspecifica?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  diagnosticoPresuntivo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  prioridad?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  estado?: string;
}
