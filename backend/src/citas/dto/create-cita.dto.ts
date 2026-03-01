import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateCitaDto {
  @ApiProperty()
  @IsNumber()
  pacienteId: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  medicoId?: number;

  @ApiProperty()
  @IsDateString()
  fechaCita: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  horaCita?: string;

  @ApiProperty()
  @IsString()
  especialidad: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  motivo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  estado?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notas?: string;
}
