import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { MovementType } from '../../common/enums/prisma.enums';
import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateSparePartMovementDto {
  @ApiProperty({ enum: MovementType })
  @IsEnum(MovementType)
  type: MovementType;

  @ApiProperty()
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiProperty()
  @IsString()
  reason: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reference?: string;

  @ApiProperty()
  @IsString()
  performedBy: string;
}
