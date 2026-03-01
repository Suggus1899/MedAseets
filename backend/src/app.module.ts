import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './common/prisma/prisma.module';
import { AssetsModule } from './assets/assets.module';
import { WorkOrdersModule } from './work-orders/work-orders.module';
import { SparePartsModule } from './spare-parts/spare-parts.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { AuditModule } from './audit/audit.module';
import { DeviceCatalogModule } from './device-catalog/device-catalog.module';
import { ClinicalRecordsModule } from './clinical-records/clinical-records.module';
import { PersonalAutorizadoModule } from './personal-autorizado/personal-autorizado.module';
import { PacientesModule } from './pacientes/pacientes.module';
import { AdmisionesModule } from './admisiones/admisiones.module';
import { EncuentrosModule } from './encuentros/encuentros.module';
import { CitasModule } from './citas/citas.module';
import { InterconsultasModule } from './interconsultas/interconsultas.module';
import { EspecialidadesModule } from './especialidades/especialidades.module';
import { FormatoEmergenciaModule } from './formato-emergencia/formato-emergencia.module';
import { FormatoHospitalizacionModule } from './formato-hospitalizacion/formato-hospitalizacion.module';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { RolesGuard } from './auth/guards/roles.guard';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AssetsModule,
    WorkOrdersModule,
    SparePartsModule,
    UsersModule,
    AuthModule,
    AuditModule,
    DeviceCatalogModule,
    ClinicalRecordsModule,
    PersonalAutorizadoModule,
    PacientesModule,
    AdmisionesModule,
    EncuentrosModule,
    CitasModule,
    InterconsultasModule,
    EspecialidadesModule,
    FormatoEmergenciaModule,
    FormatoHospitalizacionModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
