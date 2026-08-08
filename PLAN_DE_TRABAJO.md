# Sistema de Agendamiento de Citas Médicas — Dispensario Unitrópico

---

## 1. Stack

| Capa | Tecnología |
|---|---|
| Backend / API | **NestJS (Node.js + TypeScript)** |
| Frontend | **React + Vite + TypeScript** |
| Base de datos | **PostgreSQL 16** |
| ORM / Migraciones | **Prisma** (migrations + seeders) |
| Autenticación | **JWT (passport-jwt) + bcrypt** |
| Notificaciones | **En la aplicación** (avisos en el frontend, sin dependencias externas) |
| Contenedores | **Opcional (Docker)** — se recomienda instalación local de PostgreSQL y Node.js |
| Pruebas | **Jest + Supertest** (backend), **Vitest** (frontend) |
| Linting | **ESLint + Prettier** |

---

## 2. Base de datos — Configuración y tablas

### 2.1 Configuración

- **Motor:** PostgreSQL 16 (instalación local o base de datos en la nube, ej. Neon, Supabase, Railway).
- **Conexión:** variables de entorno `DATABASE_URL=postgresql://unitropico:unitropico123@localhost:5432/dispensario_unitropico` en el `.env` del backend.
- **ORM:** Prisma — el esquema se define en `schema.prisma`, se genera con `npx prisma migrate dev` y se alimentan los catálogos con seeders.
- **Total de tablas: 6** (según el modelo entidad-relación documentado).

### 2.2 Tablas

| # | Tabla | Descripción | Relaciones clave |
|---|---|---|---|
| 1 | `TGRol` | Catálogo de roles: Paciente, Médico, Administrador | 1─N `TGUsuario` |
| 2 | `TGUsuario` | Usuario: nombre, correo institucional, usuario, contraseña cifrada, estado, teléfono, programa académico | N─1 `TGRol`; 1─N `TGBitacora`, `TGCita`, `TGHorario`, `TMSolicitudRecuperacion` |
| 3 | `TGBitacora` | Auditoría de eventos (login, ediciones, cambios de rol/estado, cancelaciones) | N─1 `TGUsuario` |
| 4 | `TGHorario` | Bloques de disponibilidad del médico (fecha, hora inicio/fin, cupos) | N─1 `TGUsuario` (médico); 1─N `TGCita` |
| 5 | `TGCita` | Citas agendadas (estado, fecha agendamiento, cancelación) | N─1 `TGUsuario` (paciente), N─1 `TGHorario` |
| 6 | `TMSolicitudRecuperacion` | Tokens de recuperación de contraseña (un solo uso, 30 min de vigencia) | N─1 `TGUsuario` |

### 2.3 Notas de diseño

- `contrasenaHash` se almacena cifrada con `bcrypt`; la confirmación de contraseña nunca se persiste (solo validación de interfaz).
- `cuposDisponibles` vive en `TGHorario`; se descuenta al agendar y se libera al cancelar. No se duplica en `TGCita`.
- El historial de eventos repetibles (inicios de sesión, modificaciones) se registra en `TGBitacora`, no como campos únicos.
- Se recomienda `soft deletes` en `TGUsuario` y `TGHorario` para conservar trazabilidad.

---

## 3. Módulos

### Módulo 1 — Usuario

**Casos de uso:** CU-01, CU-02, CU-09, CU-10, CU-11, CU-12, CU-13

**Qué toca hacer:**

- **CU-01 Registrar usuario:** `POST /api/auth/register`. Validar dominio institucional y unicidad de usuario/correo, cifrar contraseña con `bcrypt`, estado inicial `Activo`, capturar autorización de tratamiento de datos (Ley 1581/2012).
- **CU-02 Iniciar sesión:** `POST /api/auth/login`. Verificar estado activo, emitir token JWT por rol, registrar acceso en `TGBitacora`. Login con opción "mostrar contraseña" y cierre de sesión.
- **CU-13 Recuperar contraseña:** `POST /api/auth/forgot-password` y `POST /api/auth/reset-password`. Token de un solo uso con vigencia de 30 min en `TMSolicitudRecuperacion`; código temporal mostrado en pantalla (simulado, sin correo).
- **CU-09 Consultar usuarios (Admin):** `GET /api/usuarios` con filtros (nombre, correo, rol, estado).
- **CU-10 Editar usuario (Admin):** `PUT /api/usuarios/{id}` (teléfono, programa académico); validar unicidad de correo; auditoría.
- **CU-11 Activar/Desactivar usuario (Admin):** `PATCH /api/usuarios/{id}/estado`; auditoría.
- **CU-12 Asignar rol (Admin):** `PATCH /api/usuarios/{id}/rol`; valida rol existente; auditoría.

**Tablas:** `TGRol`, `TGUsuario`, `TGBitacora`, `TMSolicitudRecuperacion`

**Vistas frontend:** login, registro, recuperar contraseña, listado de usuarios, editar usuario, cambiar estado, asignar rol (Admin).

---

### Módulo 2 — Profesionales

**Casos de uso:** CU-03, CU-04, CU-05 + gestión de profesionales

**Qué toca hacer:**

- **Gestión de profesionales:** registrar, consultar y actualizar datos del personal médico (perfil institucional). Los profesionales son `TGUsuario` con rol Médico (no hay tabla nueva).
- **CU-03 Crear horario:** `POST /api/horarios`. Valida solapamiento de fechas/franjas, guarda fecha, hora inicio/fin y cupos, asocia al médico autenticado.
- **CU-04 Modificar horario:** `PUT /api/horarios/{id}`. Valida conflictos y que no afecte citas ya programadas; auditoría.
- **CU-05 Eliminar horario:** `DELETE /api/horarios/{id}`. Valida que no existan citas asociadas; elimina (soft delete) y registra auditoría.
- **Consultar agenda:** `GET /api/profesionales/agenda` (médico y administrador).

**Tablas:** `TGUsuario` (rol médico), `TGHorario`, `TGCita` (solo lectura), `TGBitacora`

**Vistas frontend:** perfil profesional, CRUD de horarios, agenda de citas del día, bloqueo temporal de bloques.

---

### Módulo 3 — Paciente

**Casos de uso:** CU-06, CU-07, CU-08

**Qué toca hacer:**

- **CU-06 Agendar cita:** `POST /api/citas`. Verificar paciente activo → consultar disponibilidad → seleccionar médico/fecha/hora → registrar cita y descontar cupo de `TGHorario` en una **transacción** → mostrar confirmación en la app.
- **CU-07 Cancelar cita:** `PATCH /api/citas/{id}/cancelar`. Actualizar estado, liberar cupo en `TGHorario`, registrar fecha/motivo/responsable de cancelación, mostrar aviso. Paciente y Administrador.
- **CU-08 Consultar historial de citas:** `GET /api/citas` con filtros (fecha, estado, médico) y visibilidad por rol: el paciente ve solo sus citas, el médico las de sus pacientes, el administrador todas. Consulta pura (no modifica datos).

**Tablas:** `TGUsuario`, `TGHorario`, `TGCita`, `TGBitacora`

**Vistas frontend:** búsqueda de médicos/horarios disponibles, formulario de agendamiento, confirmación de cita, historial de citas con filtros y cancelación.
