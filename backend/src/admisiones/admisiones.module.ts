import { Module } from '@nestjs/common';
import { AdmisionesController } from './admisiones.controller';
import { AdmisionesService } from './admisiones.service';

@Module({
  controllers: [AdmisionesController],
  providers: [AdmisionesService],
})
export class AdmisionesModule {}
