import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BitacoraService } from '../bitacora/bitacora.service';
import { formatNombreCompleto } from '../auth/jwt.strategy';

@Injectable()
export class CitasService {
  constructor(
    private prisma: PrismaService,
    private bitacoraService: BitacoraService,
  ) {}

  async agendarCita(usuarioReq: any, dto: { horarioId: number; pacienteId?: number }) {
    let pacienteId = usuarioReq.id;
    if (usuarioReq.rol === 'Administrador' && dto.pacienteId) {
      pacienteId = dto.pacienteId;
    }

    const paciente = await this.prisma.tGUsuario.findUnique({
      where: { id: pacienteId },
    });

    if (!paciente || paciente.estado !== 'Activo' || paciente.deletedAt) {
      throw new BadRequestException('El paciente debe tener una cuenta activa para agendar citas');
    }

    const horario = await this.prisma.tGHorario.findUnique({
      where: { id: dto.horarioId },
      include: { medico: true },
    });

    if (!horario || horario.deletedAt) {
      throw new NotFoundException('El bloque de horario seleccionado ya no existe');
    }

    if (horario.cuposDisponibles <= 0) {
      throw new BadRequestException('El bloque de horario seleccionado no tiene cupos disponibles');
    }

    const citaExistente = await this.prisma.tGCita.findFirst({
      where: {
        pacienteId,
        horarioId: dto.horarioId,
        estado: 'Programada',
      },
    });

    if (citaExistente) {
      throw new BadRequestException('Ya posee una cita programada en este bloque de horario');
    }

    const nuevaCita = await this.prisma.$transaction(async (tx) => {
      const hTrans = await tx.tGHorario.findUnique({
        where: { id: dto.horarioId },
      });

      if (!hTrans || hTrans.cuposDisponibles <= 0) {
        throw new BadRequestException('Cupos agotados en este horario');
      }

      await tx.tGHorario.update({
        where: { id: dto.horarioId },
        data: { cuposDisponibles: hTrans.cuposDisponibles - 1 },
      });

      return tx.tGCita.create({
        data: {
          pacienteId,
          horarioId: dto.horarioId,
          estado: 'Programada',
        },
        include: {
          paciente: true,
          horario: {
            include: {
              medico: true,
            },
          },
        },
      });
    });

    const nombrePaciente = formatNombreCompleto(nuevaCita.paciente);
    const nombreMedico = formatNombreCompleto(nuevaCita.horario.medico);

    await this.bitacoraService.registrar(
      usuarioReq.id,
      'AGENDAR_CITA',
      `Cita agendada exitosamente ID ${nuevaCita.id} para ${nombrePaciente} con Dr(a). ${nombreMedico} (${nuevaCita.horario.horaInicio}-${nuevaCita.horario.horaFin})`,
    );

    return {
      ...nuevaCita,
      paciente: { ...nuevaCita.paciente, nombre: nombrePaciente },
      horario: {
        ...nuevaCita.horario,
        medico: { ...nuevaCita.horario.medico, nombre: nombreMedico },
      },
    };
  }

  async cancelarCita(
    usuarioReq: any,
    citaId: number,
    dto: { motivoCancelacion: string },
  ) {
    const cita = await this.prisma.tGCita.findUnique({
      where: { id: citaId },
      include: { horario: true, paciente: true },
    });

    if (!cita) {
      throw new NotFoundException('La cita no existe');
    }

    if (cita.estado === 'Cancelada') {
      throw new BadRequestException('La cita ya se encuentra cancelada');
    }

    if (
      usuarioReq.rol === 'Paciente' &&
      cita.pacienteId !== usuarioReq.id
    ) {
      throw new ForbiddenException('No tiene autorización para cancelar una cita de otro paciente');
    }

    if (
      usuarioReq.rol === 'Médico' &&
      cita.horario.medicoId !== usuarioReq.id
    ) {
      throw new ForbiddenException('No tiene autorización para cancelar citas de otro médico');
    }

    const citaCancelada = await this.prisma.$transaction(async (tx) => {
      const updatedCita = await tx.tGCita.update({
        where: { id: citaId },
        data: {
          estado: 'Cancelada',
          motivoCancelacion: dto.motivoCancelacion || 'Cancelada por el usuario',
          fechaCancelacion: new Date(),
          canceladoPorId: usuarioReq.id,
        },
        include: {
          paciente: true,
          horario: { include: { medico: true } },
        },
      });

      await tx.tGHorario.update({
        where: { id: cita.horarioId },
        data: { cuposDisponibles: { increment: 1 } },
      });

      return updatedCita;
    });

    await this.bitacoraService.registrar(
      usuarioReq.id,
      'CANCELAR_CITA',
      `Cita ID ${citaId} cancelada. Motivo: ${dto.motivoCancelacion || 'N/A'}. Cupo liberado.`,
    );

    return {
      ...citaCancelada,
      paciente: { ...citaCancelada.paciente, nombre: formatNombreCompleto(citaCancelada.paciente) },
      horario: {
        ...citaCancelada.horario,
        medico: { ...citaCancelada.horario.medico, nombre: formatNombreCompleto(citaCancelada.horario.medico) },
      },
    };
  }

  async consultarHistorial(usuarioReq: any, query?: { fecha?: string; estado?: string; medicoId?: number }) {
    const whereClause: any = {};

    if (usuarioReq.rol === 'Paciente') {
      whereClause.pacienteId = usuarioReq.id;
    } else if (usuarioReq.rol === 'Médico') {
      whereClause.horario = { medicoId: usuarioReq.id };
    }

    if (query?.medicoId && usuarioReq.rol !== 'Médico') {
      whereClause.horario = { ...whereClause.horario, medicoId: Number(query.medicoId) };
    }

    if (query?.estado) {
      whereClause.estado = query.estado;
    }

    if (query?.fecha) {
      const fechaObj = new Date(query.fecha);
      whereClause.horario = { ...whereClause.horario, fecha: fechaObj };
    }

    const citas = await this.prisma.tGCita.findMany({
      where: whereClause,
      include: {
        paciente: true,
        horario: {
          include: {
            medico: true,
          },
        },
      },
      orderBy: { fechaAgendamiento: 'desc' },
    });

    return citas.map((c) => ({
      ...c,
      paciente: { ...c.paciente, nombre: formatNombreCompleto(c.paciente) },
      horario: {
        ...c.horario,
        medico: { ...c.horario.medico, nombre: formatNombreCompleto(c.horario.medico) },
      },
    }));
  }
}
