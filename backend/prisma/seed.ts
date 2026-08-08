import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export function getNombreCompleto(user: {
  primerNombre: string;
  segundoNombre?: string | null;
  primerApellido: string;
  segundoApellido?: string | null;
}) {
  return [user.primerNombre, user.segundoNombre, user.primerApellido, user.segundoApellido]
    .filter(Boolean)
    .join(' ');
}

async function main() {
  console.log('--- Iniciando Seeder de Base de Datos (Estructura Normalizada) ---');

  // 1. Roles
  const rolesData = [
    { nombre: 'Administrador', descripcion: 'Administrador del sistema con acceso total' },
    { nombre: 'Médico', descripcion: 'Personal profesional médico del dispensario' },
    { nombre: 'Paciente', descripcion: 'Estudiantes, docentes y administrativos usuarios de la salud' },
  ];

  for (const r of rolesData) {
    await prisma.tGRol.upsert({
      where: { nombre: r.nombre },
      update: {},
      create: r,
    });
  }

  const adminRole = await prisma.tGRol.findUnique({ where: { nombre: 'Administrador' } });
  const medicoRole = await prisma.tGRol.findUnique({ where: { nombre: 'Médico' } });
  const pacienteRole = await prisma.tGRol.findUnique({ where: { nombre: 'Paciente' } });

  const saltRounds = 10;

  // 2. Usuarios por defecto con Nombres Normalizados
  // Admin
  const adminPass = await bcrypt.hash('Admin123*', saltRounds);
  const admin = await prisma.tGUsuario.upsert({
    where: { correo: 'admin@unitropico.edu.co' },
    update: {},
    create: {
      primerNombre: 'Administrador',
      segundoNombre: 'Sistema',
      primerApellido: 'Principal',
      segundoApellido: 'Unitrópico',
      tipoDocumento: 'CC',
      numeroDocumento: '1000000000',
      correo: 'admin@unitropico.edu.co',
      usuario: 'admin',
      contrasenaHash: adminPass,
      estado: 'Activo',
      telefono: '3100000000',
      programaAcademico: 'Administración de Sistemas',
      habeasDataAccepted: true,
      rolId: adminRole.id,
    },
  });

  // Médico
  const medicoPass = await bcrypt.hash('Medico123*', saltRounds);
  const medico = await prisma.tGUsuario.upsert({
    where: { correo: 'medico@unitropico.edu.co' },
    update: {},
    create: {
      primerNombre: 'Carlos',
      segundoNombre: 'Alberto',
      primerApellido: 'Mendoza',
      segundoApellido: 'Ríos',
      tipoDocumento: 'CC',
      numeroDocumento: '1098765432',
      correo: 'medico@unitropico.edu.co',
      usuario: 'medico',
      contrasenaHash: medicoPass,
      estado: 'Activo',
      telefono: '3111111111',
      programaAcademico: 'Medicina General',
      habeasDataAccepted: true,
      rolId: medicoRole.id,
    },
  });

  // Paciente
  const pacientePass = await bcrypt.hash('Paciente123*', saltRounds);
  const paciente = await prisma.tGUsuario.upsert({
    where: { correo: 'paciente@unitropico.edu.co' },
    update: {},
    create: {
      primerNombre: 'Juan',
      segundoNombre: 'Carlos',
      primerApellido: 'Pérez',
      segundoApellido: 'Rodríguez',
      tipoDocumento: 'CC',
      numeroDocumento: '1122334455',
      correo: 'paciente@unitropico.edu.co',
      usuario: 'paciente',
      contrasenaHash: pacientePass,
      estado: 'Activo',
      telefono: '3222222222',
      programaAcademico: 'Ingeniería de Sistemas',
      habeasDataAccepted: true,
      rolId: pacienteRole.id,
    },
  });

  // 3. Bloque de horario de prueba para el médico
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);

  const horarioExistente = await prisma.tGHorario.findFirst({
    where: { medicoId: medico.id },
  });

  if (!horarioExistente) {
    await prisma.tGHorario.create({
      data: {
        medicoId: medico.id,
        fecha: tomorrow,
        horaInicio: '08:00',
        horaFin: '09:00',
        cuposDisponibles: 3,
      },
    });
    await prisma.tGHorario.create({
      data: {
        medicoId: medico.id,
        fecha: tomorrow,
        horaInicio: '09:00',
        horaFin: '10:00',
        cuposDisponibles: 2,
      },
    });
  }

  // 4. Registrar evento inicial en bitácora
  await prisma.tGBitacora.create({
    data: {
      usuarioId: admin.id,
      accion: 'SEED',
      detalle: 'Base de datos inicializada con nombres normalizados y documentos de identidad',
    },
  });

  console.log('--- Seeder completado exitosamente ---');
  console.log('Usuarios de prueba creados (Estructura Normalizada):');
  console.log(`1. Admin: ${getNombreCompleto(admin)} (${admin.correo})`);
  console.log(`2. Médico: ${getNombreCompleto(medico)} (${medico.correo})`);
  console.log(`3. Paciente: ${getNombreCompleto(paciente)} (${paciente.correo})`);
}

main()
  .catch((e) => {
    console.error('Error ejecutando seeder:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
