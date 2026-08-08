# INTERFAZ — Sistema de Agendamiento de Citas Médicas (Dispensario Unitrópico)

Documento descriptivo de la interfaz de usuario (UI) para el Sistema de Agendamiento de Citas Médicas del Dispensario Unitrópico. Este documento describe la estructura visual, disposición de elementos, componentes, controles de interacción, tarjetas, tablas y flujos para cada una de las pantallas de la aplicación.

---

## 1. Guía de Estilos Visuales y Lenguaje de Diseño

### 1.1 Estilo Visual
- **Estilo:** Corporativo, moderno e institucional enfocado en el sector salud.
- **Objetivo:** Transmitir confianza, limpieza clínica, accesibilidad y facilidad de uso para pacientes, personal médico y administrativo.
- **Sensación Visual:** Espaciado amplio (aire visual), contraste alto en textos y acciones principales, bordes suavemente redondeados y baja carga cognitiva.

### 1.2 Paleta de Colores
- **Color Principal / Estructural (Azul Institucional):** Azul oscuro profundo (#003366 / #001E40). Utilizado en la barra de navegación lateral, encabezados de módulo y botones principales de acción institucional.
- **Color de Acento / Salud (Verde Salud):** Verde brillante (#2ECC71 / #27AE60). Utilizado para llamados a la acción de alta prioridad ("Nueva Cita", "Agendar"), insignias de confirmación y estados activos.
- **Fondos y Superficies:**
  - Fondo general: Gris muy claro y pulcro (#F8FAFC / #F9F9FE).
  - Contenedores y tarjetas: Blanco puro (#FFFFFF) con bordes delgados de definición sutil (#E2E8F0).
  - Paneles translúcidos: Acabado tipo cristal (Glassmorphism) con desenfoque de fondo en pantallas de acceso.
- **Colores Semánticos de Estado:**
  - *Verde (Éxito / Confirmada / Activo):* Fondo verde claro translúcido con texto y punto indicador verde brillante.
  - *Naranja / Amarillo (Advertencia / Por Confirmar / Pendiente):* Fondo naranja claro translúcido con texto y punto indicador cálido.
  - *Rojo (Error / Cancelada):* Fondo rojo claro translúcido con texto y borde de alerta.
  - *Gris Neutro (Inactivo / Deshabilitado / Historial):* Fondo y texto en escala de grises con opacidad reducida.

### 1.3 Tipografía
- **Familia Tipográfica:** Sans-serif neutra y moderna (Inter).
- **Jerarquía:**
  - Títulos principales en negrita (Bold/Semi-bold).
  - Etiquetas de campos y encabezados de tabla en mayúsculas sostenidas de tamaño pequeño con espacio entre letras (Letter spacing).
  - Textos de contenido en tamaño medio para lectura rápida sin fatiga visual.

---

## 2. Estructura Global y Componentes Recurrentes (Layout Base)

La aplicación utiliza una distribución de pantalla con estructura persistente (Layout) compuesta por una **Barra Superior (TopNavBar)** y una **Barra Lateral (SideNavBar)**.

### 2.1 Barra Superior de Navegación (TopNavBar)
- **Ubicación:** Fijada en la parte superior de la pantalla.
- **Izquierda:** 
  - Logotipo y nombre comercial del sistema: *"Dispensario Unitrópico"*.
  - Icono de menú tipo hamburguesa (visibilidad en pantallas móviles para desplegar el menú).
- **Centro / Derecha (Escritorio):** 
  - Campo de búsqueda rápida con icono de lupa y placeholder *"Buscar..."* o *"Buscar paciente..."*.
- **Extremo Derecho:**
  - Icono de notificaciones (campana) con retroalimentación al pasar el cursor (hover).
  - Icono de usuario / cuenta de acceso rápido.

### 2.2 Barra Lateral de Navegación (SideNavBar)
- **Ubicación:** Columna izquierda fija de alto completo en pantallas de escritorio, con fondo Azul Institucional.
- **Sección Superior (Perfil de Usuario Logueado):**
  - Avatar o foto de perfil circular del usuario actual con borde o iniciales.
  - Nombre del usuario (ej. *"Admin Dispensario"*, *"Dra. María González"*).
  - Subtítulo con la descripción del rol (ej. *"Personal Administrativo"*, *"Médico Especialista"*).
  - **Botón de Acción Principal de la Barra:** Botón destacado en Verde Salud con texto *"Nueva Cita"* e icono de suma (`+`).
- **Navegación Principal (Lista de Opciones):**
  - Elementos de menú con icono a la izquierda y texto a la derecha:
    1. **Dashboard:** Resumen de bienvenida y métricas del día (Opción activa resaltada en fondo verde salud).
    2. **Calendario:** Vista del calendario de citas y turnos.
    3. **Pacientes:** Listado general e historial de pacientes.
    4. **Médicos:** Directorio y disponibilidad de profesionales.
    5. **Usuarios:** Panel de administración de usuarios y roles (disponible según permisos).
    6. **Reportes:** Estadísticas e informes del dispensario.
- **Sección Inferior / Pie de la Barra Lateral:**
  - Separador horizontal sutil.
  - **Configuración:** Ajustes de perfil y del sistema.
  - **Cerrar Sesión:** Enlace para finalizar la sesión del usuario.

---

## 3. Pantalla 1: Inicio de Sesión (Login / Autenticación)

### 3.1 Fondo y Disposición General
- **Fondo de Pantalla:** Imagen ambiental desenfocada de un consultorio o ambiente clínico universitario con un gradiente superpuesto en tono Azul Institucional semitransparente.
- **Contenedor del Formulario:** Tarjeta central flotante con efecto cristal translúcido (Glassmorphism), bordes redondeados y sombra suave.

### 3.2 Encabezado del Tarjeta de Login
- Icono central de salud (cruz médica / hospital) en color Azul Institucional.
- Título principal: *"Dispensario Unitrópico"*.
- Subtítulo secundario: *"Acceso al Sistema Institucional de Salud"*.
- Borde divisor sutil inferior.

### 3.3 Campos del Formulario
- **Campo de Usuario:**
  - Etiqueta superior: `USUARIO INSTITUCIONAL` (en mayúsculas pequeñas).
  - Icono a la izquierda dentro del campo: Icono de persona (`person`).
  - Campo de texto con borde sutil y placeholder: `usuario@unitropico.edu.co`.
- **Campo de Contraseña:**
  - Fila de etiqueta: Texto `CONTRASEÑA` a la izquierda y enlace `¿Olvidaste tu contraseña?` alineado a la derecha en tono azul.
  - Icono a la izquierda dentro del campo: Icono de candado (`lock`).
  - Campo de contraseña (caracteres ocultos) con placeholder: `••••••••`.
- **Botón Principal de Ingreso:**
  - Ancho completo (w-full).
  - Color Azul Institucional con texto blanco: *"Iniciar Sesión"* e icono de acceso (`login`).
- **Sección de Registro (Pie de Tarjeta):**
  - Línea divisoria superior.
  - Texto: *"¿Eres nuevo paciente?"*.
  - Enlace destacado en Verde Salud: *"Regístrate aquí"* acompañado de icono de flecha hacia adelante (`arrow_forward`).

### 3.4 Pie de Página
- Texto centrado en la parte inferior de la pantalla: `© 2024 Universidad Unitrópico. Todos los derechos reservados.`.

---

## 4. Pantalla 2: Mi Panel — Paciente (Dashboard del Paciente)

### 4.1 Encabezado del Dashboard
- **Saludo Personalizado:** Título de gran tamaño *"Hola, Paciente"*.
- **Texto Descriptivo:** *"Bienvenido a tu panel de salud en el Dispensario Unitrópico."*.
- **Botón de Acción Rápida (Derecha):** Botón rectangular en Verde Salud con texto *"Agendar Nueva Cita"* e icono de calendario con suma (`calendar_add_on`).

### 4.2 Bloque Principal: Próxima Cita (Tarjeta Hero / Bento Grid)
- **Diseño:** Tarjeta de superficie blanca de doble ancho (ocupa 2 columnas en pantalla grande), con una barra vertical verde de 4px en el borde izquierdo indicando estado confirmado y una marca de agua sutil de icono médico al fondo.
- **Encabezado Interno:** Icono de evento futuro + Título *"Próxima Cita"*.
- **Matriz de Información (3 columnas de datos):**
  1. *FECHA Y HORA:* Texto de etiqueta en mayúsculas + Fecha destacada en grande (ej. `15 Oct, 09:30 AM`).
  2. *MÉDICO:* Etiqueta + Nombre del médico (ej. `Dra. María González`) + Especialidad (`Medicina General`).
  3. *ESTADO:* Etiqueta + Insignia redonda de fondo verde claro con texto verde e indicador de punto: `Confirmada`.
- **Acciones de la Cita (Pie de la Tarjeta):**
  - Botón secundario con borde azul: *"Re-agendar"*.
  - Botón de texto en color rojo: *"Cancelar Cita"*.

### 4.3 Bloque Secundario: Anuncios del Dispensario
- **Ubicación:** Columna lateral derecha junto a la tarjeta de próxima cita.
- **Encabezado:** Icono de megáfono/anuncio en color amarillo/naranja + Título *"Anuncios"*.
- **Tarjetas de Anuncio (Lista):**
  - *Anuncio 1:* Insignia pequeña en azul `CAMPAÑA` + Título *"Jornada de Vacunación"* + Descripción de fechas e infecciones a cubrir.
  - *Anuncio 2:* Insignia pequeña en verde `AVISO` + Título *"Nuevo Especialista"* + Descripción con bienvenida al nuevo profesional de psicología.
- **Acción Inferior:** Enlace alineado al centro *"Ver todos los anuncios"*.

### 4.4 Tabla de Historial de Citas Recientes
- **Encabezado del Contenedor:** Título *"Historial de Citas"* a la izquierda y botón de filtro con icono (`filter_list`) a la derecha.
- **Estructura de la Tabla:**
  - *Encabezados de Columna (Mayúsculas grises):* `FECHA` | `ESPECIALIDAD` | `MÉDICO` | `ESTADO` | `ACCIÓN` (alineado a la derecha).
  - *Fila 1 (Cita Realizada):* 
    - Fecha: `02 Oct 2023, 10:00 AM`
    - Especialidad: `Odontología`
    - Médico: `Dr. Carlos Vives`
    - Estado: Insignia Verde `Realizada`
    - Acción: Enlace azul *"Ver Detalles"*
  - *Fila 2 (Cita Pendiente):* 
    - Fecha: `15 Sep 2023, 02:15 PM`
    - Especialidad: `Medicina General`
    - Médico: `Dra. María González`
    - Estado: Insignia Naranja `Pendiente`
    - Acción: Enlace azul *"Ver Detalles"*
  - *Fila 3 (Cita Cancelada):* 
    - Fecha: `28 Ago 2023, 11:30 AM`
    - Especialidad: `Psicología`
    - Médico: `Lic. Ana Soto`
    - Estado: Insignia Roja `Cancelada`
    - Acción: Enlace azul *"Ver Detalles"*

---

## 5. Pantalla 3: Agenda Médica de Profesionales (Dashboard del Médico)

### 5.1 Encabezado del Módulo Médico
- **Título de la Vista:** Título de gran tamaño *"Agenda del Día"*.
- **Subtítulo:** Fecha actual (ej. *"Viernes, 24 de Noviembre de 2023"*).
- **Botón de Acción Superior:** Botón Azul Institucional con texto *"Gestionar Disponibilidad"* e icono de evento disponible (`event_available`).

### 5.2 Barra Controladora de Fecha y Indicadores de Resumen
- **Navegador de Fechas (Izquierda):** Botón flecha izquierda (`chevron_left`), texto destacado *"Hoy"*, y botón flecha derecha (`chevron_right`).
- **Resumen Estadístico del Día (Derecha):**
  - Insignia redondeada verde con punto: `5 Confirmadas`.
  - Insignia redondeada naranja con punto: `2 Pendientes`.

### 5.3 Lista de Tarjetas de Citas Programadas
- **Tarjeta de Cita Confirmada (Ejemplo):**
  - *Borde de Estado:* Franja vertical verde brillante en el borde izquierdo.
  - *Bloque de Hora (Columna Izquierda):* Fondo gris claro con hora en número grande (`08:00`) y período (`AM`).
  - *Bloque de Detalles (Centro):*
    - Nombre del paciente en tamaño destacado: `Carlos Rodríguez`.
    - Insignia a la derecha: Fondo verde con texto `Confirmada`.
    - Grilla interna de 2 columnas:
      - Motivo: Icono de estetoscopio + Texto `Control General`.
      - Tipo de Paciente: Icono de sombrero académico + Texto `Estudiante Pregrado`.
  - *Bloque de Acciones (Derecha):* Botón circular visible al pasar el cursor (hover) para *"Ver Detalles"* (`visibility`).
- **Tarjeta de Cita Por Confirmar / Pendiente (Ejemplo):**
  - *Borde de Estado:* Franja vertical en color naranja/amarillo cálido.
  - *Bloque de Hora:* `09:30 AM`.
  - *Bloque de Detalles:*
    - Nombre: `Ana María López`.
    - Insignia: Fondo naranja con texto `Por Confirmar`.
    - Grilla interna de 2 columnas:
      - Motivo: Icono de síntoma/microbio + Texto `Síntomas Respiratorios`.
      - Tipo de Paciente: Icono de persona + Texto `Docente`.
  - *Bloque de Acciones:* Botón circular para *"Ver Detalles"*.

### 5.4 Panel Lateral: Pacientes Atendidos Hoy
- **Encabezado del Panel:** Título *"Atendidos Hoy"* con una insignia circular que contiene la cifra (ej. `3`).
- **Lista de Tarjetas Compactas de Pacientes:**
  - *Elemento 1:* Avatar circular con iniciales (`MJ`) + Nombre `María Jiménez` + Subtítulo `07:30 AM - Revisión` + Icono de marca de verificación verde (`check_circle`).
  - *Elemento 2:* Avatar circular con iniciales (`JP`) + Nombre `Juan Pérez` + Subtítulo `08:45 AM - Curación` + Icono `check_circle`.
  - *Elemento 3:* Avatar circular con iniciales (`LT`) + Nombre `Laura Torres` + Subtítulo `10:00 AM - Certificado` + Icono `check_circle`.
- **Acción Inferior:** Enlace centrado *"Ver historial completo"*.

---

## 6. Pantalla 4: Gestión de Usuarios y Roles (Panel de Administración)

### 6.1 Encabezado de Administración
- **Título de la Sección:** *"Administración de Usuarios"*.
- **Descripción:** *"Gestione los accesos, roles y estado del personal en el sistema."*.

### 6.2 Barra de Filtros y Búsqueda
- **Contenedor:** Caja de superficie blanca con bordes redondeados que agrupa los controles de filtrado.
- **Campo 1 (Búsqueda de Texto):** Campo amplio con icono de lupa a la izquierda y placeholder *"Buscar por nombre o correo..."*.
- **Campo 2 (Filtro por Rol - Menú Desplegable):** Selector con opciones: `Todos los Roles`, `Administrativo`, `Médico`, `Enfermería`.
- **Campo 3 (Filtro por Estado - Menú Desplegable):** Selector con opciones: `Cualquier Estado`, `Activo`, `Inactivo`.
- **Botón de Filtros (Derecha):** Botón secundario *"Más Filtros"* con icono de embudo (`filter_list`).

### 6.3 Tabla Dense de Usuarios y Roles
- **Encabezado de la Tabla:**
  - Nombres de columnas en mayúsculas pequeñas: `USUARIO` | `ROL` | `DEPARTAMENTO` | `ÚLTIMO ACCESO` | `ESTADO` | `ACCIONES` (Alineado a la derecha).
- **Filas de Datos:**
  - *Fila 1 (Usuario Activo):*
    - **Usuario:** Avatar circular con iniciales `CM` + Nombre `Dr. Carlos Mendoza` + Correo `carlos.mendoza@unitropico.edu.co`.
    - **Rol:** `Médico Especialista`.
    - **Departamento:** `Medicina General`.
    - **Último Acceso:** `Hoy, 08:30 AM`.
    - **Estado:** Insignia verde redonda `Activo` con punto de estado.
    - **Acciones:** Iconos de acción rápida a la derecha:
      - Icono de lápiz (`edit`) para editar rol/datos.
      - Icono de reloj/historial (`history`) para consultar bitácora.
      - Icono de bloqueo (`block`) en color naranja para desactivar usuario.
  - *Fila 2 (Usuario Activo):*
    - **Usuario:** Avatar `LM` + Nombre `Laura Martinez` + Correo `laura.martinez@unitropico.edu.co`.
    - **Rol:** `Administrativo`.
    - **Departamento:** `Recepción`.
    - **Último Acceso:** `Ayer, 04:15 PM`.
    - **Estado:** Insignia verde `Activo`.
    - **Acciones:** Botones de edición, bitácora y desactivación.
  - *Fila 3 (Usuario Inactivo - Opacidad atenuada):*
    - **Usuario:** Avatar gris `JP` + Nombre `Javier Perez` + Correo `javier.perez@unitropico.edu.co`.
    - **Rol:** `Enfermero`.
    - **Departamento:** `Urgencias Básicas`.
    - **Último Acceso:** `Hace 1 mes`.
    - **Estado:** Insignia gris `Inactivo` con punto de estado atenuado.
    - **Acciones:** Botones de edición, bitácora y botón verde de activación (`check_circle`).

### 6.4 Control de Paginación (Pie de Tabla)
- **Izquierda:** Texto de conteo de registros: *"Mostrando 1 a 3 de 45 usuarios"*.
- **Derecha (Botones de Paginación):**
  - Botón *"Anterior"* (Deshabilitado / opacidad reducida).
  - Botón de página *"1"* destacado con fondo Azul Institucional.
  - Botones de página numerados *"2"*, *"3"*.
  - Botón *"Siguiente"*.

---

## 7. Matriz Resumen de Pantallas y Componentes

| # | Pantalla | Componentes Clave | Propósito Principal |
|---|---|---|---|
| 1 | **Inicio de Sesión** | Tarjeta Glassmorphism, campos de usuario/contraseña, botón de ingreso, enlace a contraseña olvidada y registro. | Autenticación segura de usuarios según su rol institucional. |
| 2 | **Panel del Paciente** | Tarjeta Hero de próxima cita con contador, panel de anuncios, tabla de historial de citas con insignias de estado. | Permitir al paciente consultar sus citas activas, agendar nuevas citas y revisar su historial. |
| 3 | **Agenda Médica** | Selector de fecha diaria, contadores de citas, tarjetas de citas con motivos/tipos de usuario, lista de pacientes atendidos. | Facilitar al profesional médico la gestión de su consulta del día y la disponibilidad. |
| 4 | **Gestión de Usuarios** | Barra de búsqueda y filtros combinados, tabla estructurada de usuarios con avatares, insignias de rol y estado, acciones de edición/bitácora/desactivación. | Permitir al Administrador gestionar accesos, asignar roles y monitorear la bitácora del sistema. |
