export type RolNombre = 'Administrador' | 'Médico' | 'Paciente';

export interface Usuario {
  id: number;
  primerNombre: string;
  segundoNombre?: string;
  primerApellido: string;
  segundoApellido?: string;
  tipoDocumento?: string;
  numeroDocumento?: string;
  nombre?: string; // Formatted full name
  correo: string;
  usuario: string;
  estado: 'Activo' | 'Inactivo';
  telefono?: string;
  programaAcademico?: string;
  rol?: { id: number; nombre: RolNombre };
  createdAt?: string;
}

export interface Horario {
  id: number;
  medicoId: number;
  medico: Usuario;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  cuposDisponibles: number;
  citas?: any[];
}

export interface Cita {
  id: number;
  pacienteId: number;
  paciente: Usuario;
  horarioId: number;
  horario: Horario;
  estado: 'Programada' | 'Cancelada' | 'Completada';
  fechaAgendamiento: string;
  motivoCancelacion?: string;
  fechaCancelacion?: string;
  canceladoPorId?: number;
}

export interface BitacoraItem {
  id: number;
  usuarioId?: number;
  usuario?: Usuario;
  accion: string;
  detalle: string;
  fechaCreacion: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  type: 'info' | 'success' | 'warning' | 'error';
}
