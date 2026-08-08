#!/bin/sh
set -e

echo "Esperando a que la base de datos PostgreSQL esté lista..."
until node -e "const net = require('net'); const client = net.createConnection({ host: 'postgres_db', port: 5432 }, () => { client.end(); process.exit(0); }); client.on('error', () => process.exit(1));" 2>/dev/null; do
  echo "Esperando conexión con postgres_db:5432..."
  sleep 2
done

echo "¡Base de datos lista! Aplicando nueva estructura de esquema Prisma (force-reset)..."
npx prisma db push --force-reset --accept-data-loss

echo "Ejecutando Seeder de datos iniciales..."
npx prisma db seed || true

echo "Iniciando servidor Backend NestJS..."
npm run start:dev
