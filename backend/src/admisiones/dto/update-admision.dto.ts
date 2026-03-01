import { PartialType } from '@nestjs/swagger';
import { CreateAdmisionDto } from './create-admision.dto';

export class UpdateAdmisionDto extends PartialType(CreateAdmisionDto) {}
