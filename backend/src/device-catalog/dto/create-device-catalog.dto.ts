import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DeviceCategory, RiskClass } from '../../common/enums/prisma.enums';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateDeviceCatalogDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty({ enum: DeviceCategory })
  @IsEnum(DeviceCategory)
  category: DeviceCategory;

  @ApiProperty({ enum: RiskClass })
  @IsEnum(RiskClass)
  riskClass: RiskClass;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}
