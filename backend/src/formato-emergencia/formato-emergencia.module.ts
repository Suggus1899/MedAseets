import { Module } from '@nestjs/common';
import { PrismaModule } from '../common/prisma/prisma.module';
import { FormatoEmergenciaController } from './formato-emergencia.controller';
import { FormatoEmergenciaService } from './formato-emergencia.service';

@Module({
  imports: [PrismaModule],
  controllers: [FormatoEmergenciaController],
  providers: [FormatoEmergenciaService],
})
export class FormatoEmergenciaModule {}
