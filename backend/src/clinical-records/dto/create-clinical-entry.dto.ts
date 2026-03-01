import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ClinicalEntryType, ClinicalShift } from '../../common/enums/prisma.enums';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateClinicalEntryDto {
  @ApiProperty({ enum: ClinicalShift })
  @IsEnum(ClinicalShift)
  shift: ClinicalShift;

  @ApiProperty({ enum: ClinicalEntryType })
  @IsEnum(ClinicalEntryType)
  entryType: ClinicalEntryType;

  @ApiProperty()
  @IsString()
  notes: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  authorId?: string;
}
