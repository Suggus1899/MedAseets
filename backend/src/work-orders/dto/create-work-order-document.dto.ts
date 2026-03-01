import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateWorkOrderDocumentDto {
  @ApiProperty()
  @IsString()
  fileName: string;

  @ApiProperty()
  @IsString()
  fileUrl: string;

  @ApiProperty({ description: 'MIME type o tipo de archivo' })
  @IsString()
  fileType: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;
}
