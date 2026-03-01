import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString } from 'class-validator';

export class CreatePacienteDto {
  @ApiProperty()
  @IsString()
  nroHistoria: string;

  @ApiProperty()
  @IsString()
  apellidosNombres: string;

  @ApiProperty()
  @IsString()
  ci: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  fechaNacimiento?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sexo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  nacionalidad?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  direccion?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  telefono?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  telefonoEmergencia?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  lugarNacimiento?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  religion?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  estado?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tipoPaciente?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  estadoRegistro?: string;
}
