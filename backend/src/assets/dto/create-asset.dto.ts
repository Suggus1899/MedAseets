import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AssetStatus, DeviceCategory, RiskClass } from '../../common/enums/prisma.enums';
import { IsDateString, IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateAssetDto {
  @ApiProperty()
  @IsString()
  code: string;

  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  model: string;

  @ApiProperty()
  @IsString()
  manufacturer: string;

  @ApiProperty()
  @IsString()
  serialNumber: string;

  @ApiProperty()
  @IsDateString()
  acquisitionDate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  warrantyExpiry?: string;

  @ApiProperty()
  @IsString()
  location: string;

  @ApiProperty()
  @IsString()
  department: string;

  @ApiPropertyOptional({ enum: AssetStatus })
  @IsOptional()
  @IsEnum(AssetStatus)
  status?: AssetStatus;

  @ApiPropertyOptional({ enum: RiskClass })
  @IsOptional()
  @IsEnum(RiskClass)
  riskClass?: RiskClass;

  @ApiPropertyOptional({ enum: DeviceCategory })
  @IsOptional()
  @IsEnum(DeviceCategory)
  category?: DeviceCategory;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  catalogId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  maintenanceFrequencyDays?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  lastMaintenanceDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  nextMaintenanceDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observations?: string;
}
