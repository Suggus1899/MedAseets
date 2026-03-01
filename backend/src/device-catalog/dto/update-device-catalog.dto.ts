import { PartialType } from '@nestjs/swagger';
import { CreateDeviceCatalogDto } from './create-device-catalog.dto';

export class UpdateDeviceCatalogDto extends PartialType(CreateDeviceCatalogDto) {}
