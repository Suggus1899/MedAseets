import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString } from 'class-validator';

export class CreateEncuentroDto {
  @ApiProperty()
  pacienteId: number;

  @ApiPropertyOptional()
  @IsOptional()
  admisionId?: number;

  @ApiProperty()
  @IsString()
  tipo: string;

  @ApiProperty()
  @IsDateString()
  fecha: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  hora?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  motivoConsulta?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  enfermedadActual?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  procedencia?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  nroCama?: string;

  @ApiPropertyOptional()
  @IsOptional()
  examenFisico?: Record<string, any>;

  @ApiPropertyOptional()
  @IsOptional()
  impresionDiagnostica?: {
    codigoCie?: string;
    descripcion?: string;
    clase?: string;
  };

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tratamiento?: string;

  @ApiPropertyOptional()
  @IsOptional()
  createdById?: number;
}
