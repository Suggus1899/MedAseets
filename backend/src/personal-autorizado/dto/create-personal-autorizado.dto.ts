import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsDateString, IsEmail, IsOptional, IsString } from 'class-validator';

export class CreatePersonalAutorizadoDto {
  @ApiProperty()
  @IsString()
  ci: string;

  @ApiProperty()
  @IsString()
  nombreCompleto: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty()
  @IsString()
  rolAutorizado: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  departamento?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  especialidad?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cargo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  estado?: string;

  @ApiProperty()
  @IsDateString()
  fechaIngreso: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  fechaVencimiento?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  motivoBaja?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  autorizadoPor?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  registrado?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  fechaRegistro?: string;

  @ApiPropertyOptional()
  @IsOptional()
  usuarioId?: number;
}
