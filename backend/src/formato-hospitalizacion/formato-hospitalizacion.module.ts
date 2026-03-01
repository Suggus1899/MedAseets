import { Module } from '@nestjs/common';
import { PrismaModule } from '../common/prisma/prisma.module';
import { FormatoHospitalizacionController } from './formato-hospitalizacion.controller';
import { FormatoHospitalizacionService } from './formato-hospitalizacion.service';

@Module({
  imports: [PrismaModule],
  controllers: [FormatoHospitalizacionController],
  providers: [FormatoHospitalizacionService],
})
export class FormatoHospitalizacionModule {}
