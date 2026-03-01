import { Module } from '@nestjs/common';
import { InterconsultasController } from './interconsultas.controller';
import { InterconsultasService } from './interconsultas.service';

@Module({
  controllers: [InterconsultasController],
  providers: [InterconsultasService],
})
export class InterconsultasModule {}
