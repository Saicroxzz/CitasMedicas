# Sistema de Agendamiento de Citas Médicas — Dispensario Unitrópico

Aplicación web full-stack desarrollada en **NestJS (TypeScript)**, **React + Vite**, **PostgreSQL 16**, **Prisma ORM** y **Docker Compose**.

---

## 🚀 Guía de Inicio Rápido con Docker

### Requisitos Previos
Tener instalado **[Docker Desktop](https://www.docker.com/products/docker-desktop/)**.

### Paso 1: Levantar todos los servicios
Abre una terminal en la carpeta del proyecto y ejecuta:

```bash
docker-compose up --build
```

Esto descargará e iniciará automáticamente 4 contenedores:
1. **Base de Datos PostgreSQL 16** (`postgres_db`) en puerto `5432`.
2. **Cliente Gráfico de Base de Datos (Adminer GUI)** (`db_gui`) en puerto `8080`.
3. **Backend API (NestJS + Prisma)** (`backend`) en puerto `3000` (se aplican las migraciones y seeders automáticamente).
4. **Frontend App (React + Vite)** (`frontend`) en puerto `5173`.

---

## 🌐 Puertos y Accesos en `localhost`

| Servicio | URL / Acceso | Descripción |
|---|---|---|
| **Frontend Web App** | `http://localhost:5173` | Interfaz gráfica interactiva de agendamiento |
| **Backend API REST** | `http://localhost:3000` | Endpoints API de NestJS |
| **Visor Gráfico de BD (Adminer)** | `http://localhost:8080` | Interfaz web para explorar tablas y registros |
| **PostgreSQL Engine** | `localhost:5432` | Servidor Postgres directo |

---

## 🔑 Credenciales de la Base de Datos (Visor Gráfico Adminer en `http://localhost:8080`)

Para entrar al visor gráfico de la base de datos en `http://localhost:8080`:
- **Sistema:** `PostgreSQL`
- **Servidor:** `postgres_db` (o `localhost` si entras desde fuera de Docker)
- **Usuario:** `unitropico`
- **Contraseña:** `unitropico`
- **Base de datos:** `dispensario_unitropico`

---

## 👤 Cuentas Demo Preconfiguradas en la Aplicación

Puedes hacer login con cualquiera de los 3 usuarios pre-creados (o registrarte de cero con tu propio correo `@unitropico.edu.co`):

| Rol | Correo / Usuario | Contraseña | Capacidades en la App |
|---|---|---|---|
| **Administrador** | `admin@unitropico.edu.co` / `admin` | `Admin123*` | Gestión de Usuarios (CRUD, activar/desactivar, asignar roles), Gestión de Horarios y Bitácora de Auditoría. |
| **Médico** | `medico@unitropico.edu.co` / `medico` | `Medico123*` | Publicar franjas de atención y cupos, modificar/eliminar bloques y ver agenda diaria de pacientes. |
| **Paciente** | `paciente@unitropico.edu.co` / `paciente` | `Paciente123*` | Buscar horarios disponibles por médico/fecha, agendar citas en 1 clic y cancelar con motivo. |

---

## 📋 Resumen de Módulos y Casos de Uso Cumplidos

### Módulo 1 — Usuarios y Autenticación
- **CU-01 Registrar usuario:** Validación de correo institucional `@unitropico.edu.co`, encriptado `bcrypt`, Habeas Data Ley 1581/2012.
- **CU-02 Iniciar sesión:** Autenticación JWT, opción mostrar contraseña, registro en Bitácora.
- **CU-13 Recuperar contraseña:** Código temporal simulado de un solo uso de 30 min.
- **CU-09 Consultar usuarios:** Filtros por nombre, correo, rol y estado para Administrador.
- **CU-10, CU-11, CU-12:** Edición de datos, cambio de estado (Activo/Inactivo) y reasignación de roles.

### Módulo 2 — Profesionales y Horarios
- **CU-03 Crear horario:** Validación estricta de solapamiento de fechas/franjas del médico.
- **CU-04 Modificar horario:** Validación de no tener citas ya agendadas.
- **CU-05 Eliminar horario:** Soft delete en `TGHorario` con auditoría.

### Módulo 3 — Pacientes y Citas
- **CU-06 Agendar cita:** Transacción atómica en PostgreSQL que descuenta el cupo de `TGHorario` y crea `TGCita` en estado Programada.
- **CU-07 Cancelar cita:** Actualización a estado Cancelada, registro de motivo y reingreso automático del cupo en `TGHorario`.
- **CU-08 Consultar historial:** Filtros por fecha y estado según el rol (Paciente ve solo sus citas, Médico ve sus pacientes, Admin ve todo).
- **Notificaciones en la App:** Notificador interactivo integrado en el Navbar sin dependencias externas.
