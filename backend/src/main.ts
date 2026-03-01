import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable CORS
  app.enableCors();

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // API prefix
  app.setGlobalPrefix('api');

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('MedAssets API')
    .setDescription('Sistema de Inventario y Mantenimiento de Equipos Médicos')
    .setVersion('1.0')
    .addTag('assets', 'Gestión de activos médicos')
    .addTag('work-orders', 'Gestión de órdenes de trabajo')
    .addTag('spare-parts', 'Gestión de repuestos')
    .addTag('users', 'Gestión de usuarios')
    .addTag('auth', 'Autenticación y autorización')
    .addTag('audit', 'Auditoría y trazabilidad')
    .addTag('device-catalog', 'Catálogo de dispositivos y clasificación')
    .addTag('clinical-records', 'Historias clínicas y turnos')
    .addTag('personal-autorizado', 'Whitelist de personal autorizado')
    .addTag('pacientes', 'Pacientes (esquema hospital)')
    .addTag('admisiones', 'Admisiones hospitalarias')
    .addTag('encuentros', 'Encuentros clínicos')
    .addTag('citas', 'Citas médicas')
    .addTag('interconsultas', 'Interconsultas médicas')
    .addTag('especialidades', 'Especialidades médicas')
    .addTag('formato-emergencia', 'Formato de emergencia')
    .addTag('formato-hospitalizacion', 'Formato de hospitalización')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  
  console.log(`🚀 Application is running on: http://localhost:${port}`);
  console.log(`📚 Swagger documentation: http://localhost:${port}/api/docs`);
}

bootstrap();
