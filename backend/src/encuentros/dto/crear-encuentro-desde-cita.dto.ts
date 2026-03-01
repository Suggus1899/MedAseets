import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CrearEncuentroDesdeCitaDto {
  @ApiProperty()
  @IsNumber()
  citaId: number;

  @ApiProperty()
  @IsNumber()
  medicoId: number;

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
  @IsString()
  observaciones?: string;
}
