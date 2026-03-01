import { Prisma, PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { DeviceCategory, RiskClass } from '../src/common/enums/prisma.enums';
import { ESPECIALIDADES_MEDICAS } from '../src/config/especialidades.config';

const prisma = new PrismaClient();

const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 10;
  return bcrypt.hash(password, saltRounds);
};

const catalogItems = [
  {
    name: 'Collar ortopédico',
    category: DeviceCategory.NON_INVASIVE,
    riskClass: RiskClass.CLASS_I,
  },
  {
    name: 'Camas clínicas',
    category: DeviceCategory.NON_INVASIVE,
    riskClass: RiskClass.CLASS_I,
  },
  {
    name: 'Frascos para recolectar orina',
    category: DeviceCategory.NON_INVASIVE,
    riskClass: RiskClass.CLASS_I,
  },
  {
    name: 'Estetoscopios',
    category: DeviceCategory.NON_INVASIVE,
    riskClass: RiskClass.CLASS_I,
  },
  {
    name: 'Vendas',
    category: DeviceCategory.NON_INVASIVE,
    riskClass: RiskClass.CLASS_I,
  },
  {
    name: 'Guantes quirúrgicos',
    category: DeviceCategory.INVASIVE,
    riskClass: RiskClass.CLASS_II,
  },
  {
    name: 'Prótesis dentales removibles',
    category: DeviceCategory.INVASIVE,
    riskClass: RiskClass.CLASS_II,
  },
  {
    name: 'Preservativos masculinos',
    category: DeviceCategory.NON_INVASIVE,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Equipos de diálisis',
    category: DeviceCategory.ACTIVE,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Equipos de electrocirugía',
    category: DeviceCategory.ACTIVE,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Desfibriladores automáticos externos',
    category: DeviceCategory.ACTIVE,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Bombas de infusión sanguínea',
    category: DeviceCategory.ACTIVE,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Oxímetros de pulso',
    category: DeviceCategory.ACTIVE,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Ventiladores respiratorios',
    category: DeviceCategory.ACTIVE,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Litotriptores',
    category: DeviceCategory.ACTIVE,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Equipos para hemodiálisis',
    category: DeviceCategory.ACTIVE,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Catéteres venosos/arteriales',
    category: DeviceCategory.INVASIVE,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Electroencefalógrafo',
    category: DeviceCategory.ACTIVE,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Equipos para rayos X',
    category: DeviceCategory.ACTIVE,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Incubadoras',
    category: DeviceCategory.ACTIVE,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Máquinas de anestesia',
    category: DeviceCategory.ACTIVE,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Bombas de sangre cardiopulmonares',
    category: DeviceCategory.ACTIVE,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Cámaras para terapia hiperbárica',
    category: DeviceCategory.ACTIVE,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Sistemas de diagnóstico por ultrasonido',
    category: DeviceCategory.ACTIVE,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Aceleradores lineales',
    category: DeviceCategory.ACTIVE,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Suturas quirúrgicas (piel o internas)',
    category: DeviceCategory.INVASIVE,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Reactivos para VIH/Hepatitis',
    category: DeviceCategory.IVD,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Marcadores tumorales',
    category: DeviceCategory.IVD,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Soluciones para lentes de contacto',
    category: DeviceCategory.NON_INVASIVE,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Lentes de contacto',
    category: DeviceCategory.INVASIVE,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Bolsas de sangre',
    category: DeviceCategory.NON_INVASIVE,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Jeringas de insulina para autoaplicación',
    category: DeviceCategory.INVASIVE,
    riskClass: RiskClass.CLASS_III,
  },
  {
    name: 'Suturas absorbibles',
    category: DeviceCategory.INVASIVE,
    riskClass: RiskClass.CLASS_IV,
  },
  {
    name: 'Marcapasos cardíacos',
    category: DeviceCategory.ACTIVE,
    riskClass: RiskClass.CLASS_IV,
  },
  {
    name: 'Desfibriladores implantables',
    category: DeviceCategory.ACTIVE,
    riskClass: RiskClass.CLASS_IV,
  },
  {
    name: 'Implantes mamarios',
    category: DeviceCategory.INVASIVE,
    riskClass: RiskClass.CLASS_IV,
  },
  {
    name: 'Catéteres intravasculares',
    category: DeviceCategory.INVASIVE,
    riskClass: RiskClass.CLASS_IV,
  },
  {
    name: 'Estimuladores eléctricos implantables',
    category: DeviceCategory.ACTIVE,
    riskClass: RiskClass.CLASS_IV,
  },
  {
    name: 'Válvulas cardíacas',
    category: DeviceCategory.INVASIVE,
    riskClass: RiskClass.CLASS_IV,
  },
  {
    name: 'Stents coronarios/cerebrales',
    category: DeviceCategory.INVASIVE,
    riskClass: RiskClass.CLASS_IV,
  },
  {
    name: 'Prótesis vasculares',
    category: DeviceCategory.INVASIVE,
    riskClass: RiskClass.CLASS_IV,
  },
  {
    name: 'Catéteres para angioplastia',
    category: DeviceCategory.INVASIVE,
    riskClass: RiskClass.CLASS_IV,
  },
  {
    name: 'Clips para aneurismas',
    category: DeviceCategory.INVASIVE,
    riskClass: RiskClass.CLASS_IV,
  },
  {
    name: 'Prótesis de cadera',
    category: DeviceCategory.INVASIVE,
    riskClass: RiskClass.CLASS_IV,
  },
  {
    name: 'Catéteres neuroradiológicos',
    category: DeviceCategory.INVASIVE,
    riskClass: RiskClass.CLASS_IV,
  },
  {
    name: 'Cementos óseos con antibióticos',
    category: DeviceCategory.INVASIVE,
    riskClass: RiskClass.CLASS_IV,
  },
  {
    name: 'Dispositivos intrauterinos',
    category: DeviceCategory.INVASIVE,
    riskClass: RiskClass.CLASS_IV,
  },
];

async function main() {
  console.log('🌱 Starting database seed...');
  console.log('🔐 Sistema de Whitelist de Personal Autorizado habilitado\n');

  console.log('📋 Paso 1: Creando SUPER_ADMIN inicial...');
  const superAdminPassword = await hashPassword('SuperAdmin2024!');

  const existingSuperAdmin = await prisma.usuario.findFirst({
    where: { role: 'SUPER_ADMIN' },
  });

  const existingAuthAdmin = await prisma.user.findUnique({
    where: { email: 'superadmin@hospital.com' },
  });

  let superAdmin = existingSuperAdmin;
  if (!existingSuperAdmin) {
    superAdmin = await prisma.usuario.create({
      data: {
        nombre: 'Super Administrador del Sistema',
        email: 'superadmin@hospital.com',
        password: superAdminPassword,
        ci: 'V00000001',
        cargo: 'Administrador General del Sistema',
        role: 'SUPER_ADMIN',
      },
    });
    console.log('✅ SUPER_ADMIN creado:', superAdmin.email);

    await prisma.personalAutorizado.create({
      data: {
        ci: 'V00000001',
        nombreCompleto: 'Super Administrador del Sistema',
        email: 'superadmin@hospital.com',
        rolAutorizado: 'SUPER_ADMIN',
        departamento: 'Sistemas',
        cargo: 'Administrador General del Sistema',
        estado: 'ACTIVO',
        fechaIngreso: new Date(),
        autorizadoPor: 'Sistema (Seed Inicial)',
        registrado: true,
        fechaRegistro: new Date(),
        usuarioId: superAdmin.id,
      },
    });
  } else {
    console.log('ℹ️  SUPER_ADMIN ya existe:', existingSuperAdmin.email);
  }

  if (!existingAuthAdmin) {
    await prisma.user.create({
      data: {
        email: 'superadmin@hospital.com',
        password: superAdminPassword,
        firstName: 'Super',
        lastName: 'Admin',
        role: 'ADMIN',
      },
    });
  }

  console.log('\n📋 Paso 2: Creando Personal Autorizado de prueba (whitelist)...');

  const personalAutorizadoPrueba = [
    {
      ci: 'V12345678',
      nombreCompleto: 'Dr. Carlos Eduardo García Méndez',
      email: 'carlos.garcia@hospital.com',
      rolAutorizado: 'MEDICO',
      departamento: 'Medicina Interna',
      especialidad: 'Medicina Interna',
      cargo: 'Médico Internista',
      fechaIngreso: new Date('2020-01-15'),
      autorizadoPor: 'RRHH - María González',
    },
    {
      ci: 'V13579246',
      nombreCompleto: 'Dra. Francisca del Carmen Henríquez Soto',
      email: 'francisca.henriquez@hospital.com',
      rolAutorizado: 'MEDICO',
      departamento: 'Medicina Paliativa',
      especialidad: 'Medicina Paliativa',
      cargo: 'Médica Paliativa',
      fechaIngreso: new Date('2019-03-20'),
      autorizadoPor: 'RRHH - María González',
    },
    {
      ci: 'V11223344',
      nombreCompleto: 'Dr. Juan Alberto Pérez Ramírez',
      email: 'juan.perez@hospital.com',
      rolAutorizado: 'MEDICO',
      departamento: 'Cirugía General',
      especialidad: 'Cirugía General',
      cargo: 'Médico Cirujano',
      fechaIngreso: new Date('2021-03-10'),
      autorizadoPor: 'RRHH - María González',
    },
    {
      ci: 'V87654321',
      nombreCompleto: 'Dra. Ana Sofía Martínez García',
      email: 'ana.martinez@hospital.com',
      rolAutorizado: 'MEDICO',
      departamento: 'Pediatría',
      especialidad: 'Pediatría',
      cargo: 'Médica Pediatra',
      fechaIngreso: new Date('2019-06-01'),
      autorizadoPor: 'RRHH - María González',
    },
    {
      ci: 'V24681357',
      nombreCompleto: 'Dr. Andrés Felipe Rodríguez Cortés',
      email: 'andres.rodriguez@hospital.com',
      rolAutorizado: 'MEDICO',
      departamento: 'Pediatría',
      especialidad: 'Neumología Pediátrica',
      cargo: 'Neumologo Pediátrico',
      fechaIngreso: new Date('2020-07-15'),
      autorizadoPor: 'RRHH - María González',
    },
    {
      ci: 'V44332211',
      nombreCompleto: 'Dr. Luis Fernando Castro Mendoza',
      email: 'luis.castro@hospital.com',
      rolAutorizado: 'MEDICO',
      departamento: 'Traumatología',
      especialidad: 'Traumatología',
      cargo: 'Médico Traumatólogo',
      fechaIngreso: new Date('2017-05-15'),
      autorizadoPor: 'RRHH - María González',
    },
    {
      ci: 'V35791113',
      nombreCompleto: 'Dr. Gonzalo Javier Valenzuela Rivas',
      email: 'gonzalo.valenzuela@hospital.com',
      rolAutorizado: 'MEDICO',
      departamento: 'Cirugía General',
      especialidad: 'Cirugía de Manos',
      cargo: 'Cirujano de Manos',
      fechaIngreso: new Date('2018-09-10'),
      autorizadoPor: 'RRHH - María González',
    },
    {
      ci: 'V46802468',
      nombreCompleto: 'Dra. Viviana Catalina Morales Bravo',
      email: 'viviana.morales@hospital.com',
      rolAutorizado: 'MEDICO',
      departamento: 'Odontología',
      especialidad: 'Odontología',
      cargo: 'Cirujana Dentista',
      fechaIngreso: new Date('2021-01-20'),
      autorizadoPor: 'RRHH - María González',
    },
    {
      ci: 'V66778899',
      nombreCompleto: 'Dr. Pedro Andrés Flores Reyes',
      email: 'pedro.flores@hospital.com',
      rolAutorizado: 'MEDICO',
      departamento: 'Otorrinolaringología',
      especialidad: 'Otorrinolaringología',
      cargo: 'Médico ORL',
      fechaIngreso: new Date('2019-08-10'),
      autorizadoPor: 'RRHH - María González',
    },
    {
      ci: 'V22334455',
      nombreCompleto: 'Dra. Vanessa Irina Moreno Díaz',
      email: 'vanessa.moreno@hospital.com',
      rolAutorizado: 'MEDICO',
      departamento: 'Dermatología',
      especialidad: 'Dermatología',
      cargo: 'Médica Dermatóloga',
      fechaIngreso: new Date('2020-11-20'),
      autorizadoPor: 'RRHH - María González',
    },
    {
      ci: 'V57912346',
      nombreCompleto: 'Dr. Cristóbal Miguel Sánchez López',
      email: 'cristobal.sanchez@hospital.com',
      rolAutorizado: 'MEDICO',
      departamento: 'Fisiatría',
      especialidad: 'Fisiatría',
      cargo: 'Médico Fisiatra',
      fechaIngreso: new Date('2019-02-10'),
      autorizadoPor: 'RRHH - María González',
    },
    {
      ci: 'V55667788',
      nombreCompleto: 'Dra. María Elena López Rodríguez',
      email: 'maria.elena@hospital.com',
      rolAutorizado: 'MEDICO',
      departamento: 'Ginecología y Obstetricia',
      especialidad: 'Ginecología',
      cargo: 'Médica Ginecóloga',
      fechaIngreso: new Date('2018-09-20'),
      autorizadoPor: 'RRHH - María González',
    },
    {
      ci: 'V68024680',
      nombreCompleto: 'Dr. Roberto Ignacio Vargas Muñoz',
      email: 'roberto.vargas@hospital.com',
      rolAutorizado: 'MEDICO',
      departamento: 'Gastroenterología',
      especialidad: 'Gastroenterología',
      cargo: 'Médico Gastroenterólogo',
      fechaIngreso: new Date('2020-05-15'),
      autorizadoPor: 'RRHH - María González',
    },
    {
      ci: 'V79135792',
      nombreCompleto: 'Dra. Eliana Patricia Reyes Serrano',
      email: 'eliana.reyes@hospital.com',
      rolAutorizado: 'MEDICO',
      departamento: 'Hematología',
      especialidad: 'Hematología',
      cargo: 'Médica Hematóloga',
      fechaIngreso: new Date('2019-11-05'),
      autorizadoPor: 'RRHH - María González',
    },
    {
      ci: 'V80246813',
      nombreCompleto: 'Dr. Enrique Sebastián Díaz Flores',
      email: 'enrique.diaz@hospital.com',
      rolAutorizado: 'MEDICO',
      departamento: 'Psicología',
      especialidad: 'Psicología',
      cargo: 'Psicólogo Clínico',
      fechaIngreso: new Date('2021-08-10'),
      autorizadoPor: 'RRHH - María González',
    },
    {
      ci: 'V99887766',
      nombreCompleto: 'Dr. Roberto José Hernández Blanco',
      email: 'roberto.hernandez@hospital.com',
      rolAutorizado: 'ADMIN',
      departamento: 'Administración',
      cargo: 'Coordinador Administrativo',
      fechaIngreso: new Date('2022-07-01'),
      autorizadoPor: 'RRHH - María González',
    },
  ];

  for (const personal of personalAutorizadoPrueba) {
    const existing = await prisma.personalAutorizado.findUnique({
      where: { ci: personal.ci },
    });
    if (!existing) {
      await prisma.personalAutorizado.create({
        data: {
          ...personal,
          estado: 'ACTIVO',
          registrado: false,
        },
      });
      console.log(
        `   ✅ Autorizado: ${personal.nombreCompleto} (${personal.ci}) - ${personal.rolAutorizado}`,
      );
    } else {
      console.log(`   ℹ️  Ya existe: ${personal.nombreCompleto} (${personal.ci})`);
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('🎯 RESUMEN DEL SEED');
  console.log('='.repeat(60));

  console.log('\n🔑 CREDENCIALES SUPER_ADMIN:');
  console.log('   Email:    superadmin@hospital.com');
  console.log('   Password: SuperAdmin2024!');
  console.log('   Rol:      SUPER_ADMIN');

  console.log('\n📋 PERSONAL AUTORIZADO PARA REGISTRO (whitelist):');
  console.log('   ✅ 15 DOCTORES - Una para cada especialidad del sistema');
  console.log('   ✅ 1 ADMIN de prueba');
  console.log('   ─────────────────────────────────────────────────────────');

  let contador = 1;
  for (const personal of personalAutorizadoPrueba) {
    console.log(`\n   ${contador}. ${personal.nombreCompleto}`);
    console.log(`      CI: ${personal.ci}`);
    console.log(`      Email: ${personal.email}`);
    if (personal.especialidad) {
      console.log(`      Especialidad: ${personal.especialidad}`);
    } else {
      console.log(`      Rol: ${personal.rolAutorizado}`);
    }
    console.log(`      Departamento: ${personal.departamento}`);
    console.log(`      Cargo: ${personal.cargo}`);
    contador++;
  }

  console.log('\n⚠️  IMPORTANTE:');
  console.log('   - Cualquier usuario que intente registrarse sin estar');
  console.log('     en la whitelist será RECHAZADO automáticamente.');
  console.log('   - El SUPER_ADMIN debe agregar personal a la whitelist');
  console.log('     vía POST /api/authorized-personnel antes de que');
  console.log('     puedan registrarse.');
  console.log('   - El nombre y CI deben coincidir EXACTAMENTE con la whitelist.');
  for (const item of catalogItems) {
    await prisma.medicalDeviceCatalog.upsert({
      where: { name: item.name },
      update: {
        category: item.category,
        riskClass: item.riskClass,
      },
      create: item,
    });
  }

  for (const especialidad of ESPECIALIDADES_MEDICAS) {
    await prisma.especialidadMedica.upsert({
      where: { id: especialidad.id },
      update: {
        nombre: especialidad.nombre,
        codigo: especialidad.codigo,
        departamento: especialidad.departamento,
        descripcion: especialidad.descripcion,
        icono: especialidad.icono || undefined,
        color: especialidad.color || undefined,
        vistaDashboard: (especialidad.vistaDashboard ?? null) as unknown as Prisma.JsonValue,
      },
      create: {
        id: especialidad.id,
        nombre: especialidad.nombre,
        codigo: especialidad.codigo,
        departamento: especialidad.departamento,
        descripcion: especialidad.descripcion,
        icono: especialidad.icono || undefined,
        color: especialidad.color || undefined,
        vistaDashboard: (especialidad.vistaDashboard ?? null) as unknown as Prisma.JsonValue,
      },
    });
  }

  console.log('\n✅ Seed completado exitosamente');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
