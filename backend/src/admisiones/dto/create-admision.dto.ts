import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString } from 'class-validator';

export class CreateAdmisionDto {
  @ApiProperty()
  pacienteId: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tipo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  servicio?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  diagnosticoIngreso?: string;

  @ApiProperty()
  @IsDateString()
  fechaAdmision: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  horaAdmision?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  fechaAlta?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  horaAlta?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  formaIngreso?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  habitacion?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cama?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  estado?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  tipoAlta?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  firmaFacultativo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observaciones?: string;

  @ApiPropertyOptional()
  @IsOptional()
  createdById?: number;
}
