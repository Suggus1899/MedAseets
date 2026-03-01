import { Module } from '@nestjs/common';
import { PersonalAutorizadoController } from './personal-autorizado.controller';
import { PersonalAutorizadoService } from './personal-autorizado.service';

@Module({
  controllers: [PersonalAutorizadoController],
  providers: [PersonalAutorizadoService],
})
export class PersonalAutorizadoModule {}
