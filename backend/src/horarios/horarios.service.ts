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
export class HorariosService {
  constructor(
    private prisma: PrismaService,
    private bitacoraService: BitacoraService,
  ) {}

  async crearHorario(
    usuarioReq: any,
    dto: { medicoId?: number; fecha: string; horaInicio: string; horaFin: string; cuposDisponibles: number },
  ) {
    let medicoId = usuarioReq.id;
    if (usuarioReq.rol === 'Administrador' && dto.medicoId) {
      medicoId = dto.medicoId;
    }

    const fechaObj = new Date(dto.fecha);

    if (dto.horaInicio >= dto.horaFin) {
      throw new BadRequestException('La hora de inicio debe ser anterior a la hora de fin');
    }

    // Validar solapamientos del mismo médico en la misma fecha
    const solapamiento = await this.prisma.tGHorario.findFirst({
      where: {
        medicoId,
        fecha: fechaObj,
        deletedAt: null,
        OR: [
          {
            AND: [
              { horaInicio: { lte: dto.horaInicio } },
              { horaFin: { gt: dto.horaInicio } },
            ],
          },
          {
            AND: [
              { horaInicio: { lt: dto.horaFin } },
              { horaFin: { gte: dto.horaFin } },
            ],
          },
          {
            AND: [
              { horaInicio: { gte: dto.horaInicio } },
              { horaFin: { lte: dto.horaFin } },
            ],
          },
        ],
      },
    });

    if (solapamiento) {
      throw new BadRequestException(
        `El médico ya posee un bloque de horario solapado en la franja ${solapamiento.horaInicio} - ${solapamiento.horaFin}`,
      );
    }

    const nuevoHorario = await this.prisma.tGHorario.create({
      data: {
        medicoId,
        fecha: fechaObj,
        horaInicio: dto.horaInicio,
        horaFin: dto.horaFin,
        cuposDisponibles: dto.cuposDisponibles > 0 ? dto.cuposDisponibles : 1,
      },
      include: {
        medico: true,
      },
    });

    const nombreMedico = formatNombreCompleto(nuevoHorario.medico);

    await this.bitacoraService.registrar(
      usuarioReq.id,
      'CREAR_HORARIO',
      `Bloque de horario creado para Dr(a). ${nombreMedico} el ${dto.fecha} (${dto.horaInicio}-${dto.horaFin}) con ${nuevoHorario.cuposDisponibles} cupos`,
    );

    return {
      ...nuevoHorario,
      medico: {
        ...nuevoHorario.medico,
        nombre: nombreMedico,
      },
    };
  }

  async modificarHorario(
    usuarioReq: any,
    id: number,
    dto: { fecha?: string; horaInicio?: string; horaFin?: string; cuposDisponibles?: number },
  ) {
    const horario = await this.prisma.tGHorario.findUnique({
      where: { id },
      include: { citas: { where: { estado: 'Programada' } } },
    });

    if (!horario || horario.deletedAt) {
      throw new NotFoundException('Bloque de horario no encontrado');
    }

    if (usuarioReq.rol === 'Médico' && horario.medicoId !== usuarioReq.id) {
      throw new ForbiddenException('No tiene permisos para modificar un horario de otro profesional');
    }

    if (horario.citas.length > 0) {
      throw new BadRequestException(
        `No se puede modificar el horario porque ya cuenta con ${horario.citas.length} cita(s) agendada(s)`,
      );
    }

    const fechaObj = dto.fecha ? new Date(dto.fecha) : horario.fecha;
    const horaInicio = dto.horaInicio || horario.horaInicio;
    const horaFin = dto.horaFin || horario.horaFin;

    if (horaInicio >= horaFin) {
      throw new BadRequestException('La hora de inicio debe ser anterior a la hora de fin');
    }

    const horarioActualizado = await this.prisma.tGHorario.update({
      where: { id },
      data: {
        fecha: fechaObj,
        horaInicio,
        horaFin,
        cuposDisponibles: dto.cuposDisponibles !== undefined ? dto.cuposDisponibles : horario.cuposDisponibles,
      },
    });

    await this.bitacoraService.registrar(
      usuarioReq.id,
      'MODIFICAR_HORARIO',
      `Horario ID ${id} modificado por el usuario ${usuarioReq.usuario}`,
    );

    return horarioActualizado;
  }

  async eliminarHorario(usuarioReq: any, id: number) {
    const horario = await this.prisma.tGHorario.findUnique({
      where: { id },
      include: { citas: { where: { estado: 'Programada' } } },
    });

    if (!horario || horario.deletedAt) {
      throw new NotFoundException('Horario no encontrado');
    }

    if (usuarioReq.rol === 'Médico' && horario.medicoId !== usuarioReq.id) {
      throw new ForbiddenException('No tiene permisos para eliminar un horario de otro profesional');
    }

    if (horario.citas.length > 0) {
      throw new BadRequestException(
        `No se puede eliminar el bloque de horario porque tiene ${horario.citas.length} cita(s) programadas. Cancélelas primero.`,
      );
    }

    const horarioEliminado = await this.prisma.tGHorario.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    await this.bitacoraService.registrar(
      usuarioReq.id,
      'ELIMINAR_HORARIO',
      `Bloque de horario ID ${id} eliminado (soft delete)`,
    );

    return { mensaje: 'Bloque de horario eliminado correctamente', id: horarioEliminado.id };
  }

  async consultarHorarios(query?: { medicoId?: number; fecha?: string; soloDisponibles?: boolean }) {
    const whereClause: any = { deletedAt: null };

    if (query?.medicoId) {
      whereClause.medicoId = Number(query.medicoId);
    }
    if (query?.fecha) {
      const fechaObj = new Date(query.fecha);
      whereClause.fecha = fechaObj;
    }
    if (query?.soloDisponibles) {
      whereClause.cuposDisponibles = { gt: 0 };
    }

    const horarios = await this.prisma.tGHorario.findMany({
      where: whereClause,
      include: {
        medico: true,
        citas: {
          where: { estado: 'Programada' },
          select: { id: true, paciente: true },
        },
      },
      orderBy: [{ fecha: 'asc' }, { horaInicio: 'asc' }],
    });

    return horarios.map((h) => ({
      ...h,
      medico: {
        ...h.medico,
        nombre: formatNombreCompleto(h.medico),
      },
    }));
  }
}
