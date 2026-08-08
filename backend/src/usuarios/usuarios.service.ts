import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BitacoraService } from '../bitacora/bitacora.service';
import { formatNombreCompleto } from '../auth/jwt.strategy';

@Injectable()
export class UsuariosService {
  constructor(
    private prisma: PrismaService,
    private bitacoraService: BitacoraService,
  ) {}

  async obtenerUsuarios(query?: { nombre?: string; correo?: string; rol?: string; estado?: string }) {
    const whereClause: any = { deletedAt: null };

    if (query?.nombre) {
      whereClause.OR = [
        { primerNombre: { contains: query.nombre, mode: 'insensitive' } },
        { primerApellido: { contains: query.nombre, mode: 'insensitive' } },
        { numeroDocumento: { contains: query.nombre, mode: 'insensitive' } },
      ];
    }
    if (query?.correo) {
      whereClause.correo = { contains: query.correo, mode: 'insensitive' };
    }
    if (query?.estado) {
      whereClause.estado = query.estado;
    }
    if (query?.rol) {
      whereClause.rol = { nombre: query.rol };
    }

    const usuarios = await this.prisma.tGUsuario.findMany({
      where: whereClause,
      select: {
        id: true,
        primerNombre: true,
        segundoNombre: true,
        primerApellido: true,
        segundoApellido: true,
        tipoDocumento: true,
        numeroDocumento: true,
        correo: true,
        usuario: true,
        estado: true,
        telefono: true,
        programaAcademico: true,
        createdAt: true,
        rol: { select: { id: true, nombre: true } },
      },
      orderBy: [{ primerApellido: 'asc' }, { primerNombre: 'asc' }],
    });

    return usuarios.map((u) => ({
      ...u,
      nombre: formatNombreCompleto(u),
    }));
  }

  async obtenerMedicos() {
    const medicos = await this.prisma.tGUsuario.findMany({
      where: {
        rol: { nombre: 'Médico' },
        estado: 'Activo',
        deletedAt: null,
      },
      select: {
        id: true,
        primerNombre: true,
        segundoNombre: true,
        primerApellido: true,
        segundoApellido: true,
        tipoDocumento: true,
        numeroDocumento: true,
        correo: true,
        telefono: true,
        programaAcademico: true,
      },
      orderBy: [{ primerApellido: 'asc' }, { primerNombre: 'asc' }],
    });

    return medicos.map((m) => ({
      ...m,
      nombre: formatNombreCompleto(m),
    }));
  }

  async editarUsuario(
    adminId: number,
    id: number,
    dto: {
      primerNombre?: string;
      segundoNombre?: string;
      primerApellido?: string;
      segundoApellido?: string;
      tipoDocumento?: string;
      numeroDocumento?: string;
      telefono?: string;
      programaAcademico?: string;
      correo?: string;
    },
  ) {
    const usuario = await this.prisma.tGUsuario.findUnique({ where: { id } });
    if (!usuario || usuario.deletedAt) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (dto.correo && dto.correo !== usuario.correo) {
      const correoNormalizado = dto.correo.trim().toLowerCase();
      if (!correoNormalizado.endsWith('@unitropico.edu.co')) {
        throw new BadRequestException('El correo debe pertenecer al dominio @unitropico.edu.co');
      }
      const existeCorreo = await this.prisma.tGUsuario.findUnique({ where: { correo: correoNormalizado } });
      if (existeCorreo) {
        throw new BadRequestException('El nuevo correo electrónico ya está en uso');
      }
    }

    const usuarioActualizado = await this.prisma.tGUsuario.update({
      where: { id },
      data: {
        primerNombre: dto.primerNombre !== undefined ? dto.primerNombre.trim() : usuario.primerNombre,
        segundoNombre: dto.segundoNombre !== undefined ? dto.segundoNombre.trim() : usuario.segundoNombre,
        primerApellido: dto.primerApellido !== undefined ? dto.primerApellido.trim() : usuario.primerApellido,
        segundoApellido: dto.segundoApellido !== undefined ? dto.segundoApellido.trim() : usuario.segundoApellido,
        tipoDocumento: dto.tipoDocumento !== undefined ? dto.tipoDocumento : usuario.tipoDocumento,
        numeroDocumento: dto.numeroDocumento !== undefined ? dto.numeroDocumento : usuario.numeroDocumento,
        telefono: dto.telefono !== undefined ? dto.telefono : usuario.telefono,
        programaAcademico: dto.programaAcademico !== undefined ? dto.programaAcademico : usuario.programaAcademico,
        correo: dto.correo ? dto.correo.trim().toLowerCase() : usuario.correo,
      },
      include: { rol: true },
    });

    const nombreCompleto = formatNombreCompleto(usuarioActualizado);

    await this.bitacoraService.registrar(
      adminId,
      'EDITAR_USUARIO',
      `Se actualizaron datos del usuario ID ${id} (${usuarioActualizado.usuario} - ${nombreCompleto})`,
    );

    return {
      ...usuarioActualizado,
      nombre: nombreCompleto,
    };
  }

  async cambiarEstado(adminId: number, id: number, estado: string) {
    if (!['Activo', 'Inactivo'].includes(estado)) {
      throw new BadRequestException('Estado inválido. Debe ser Activo o Inactivo');
    }

    const usuario = await this.prisma.tGUsuario.findUnique({ where: { id } });
    if (!usuario || usuario.deletedAt) {
      throw new NotFoundException('Usuario no encontrado');
    }

    const usuarioActualizado = await this.prisma.tGUsuario.update({
      where: { id },
      data: { estado },
    });

    await this.bitacoraService.registrar(
      adminId,
      'CAMBIO_ESTADO',
      `Estado del usuario ${usuario.usuario} cambiado a ${estado}`,
    );

    return usuarioActualizado;
  }

  async cambiarRol(adminId: number, id: number, rolId: number) {
    const rol = await this.prisma.tGRol.findUnique({ where: { id: rolId } });
    if (!rol) {
      throw new NotFoundException('Rol no válido');
    }

    const usuario = await this.prisma.tGUsuario.findUnique({ where: { id } });
    if (!usuario || usuario.deletedAt) {
      throw new NotFoundException('Usuario no encontrado');
    }

    const usuarioActualizado = await this.prisma.tGUsuario.update({
      where: { id },
      data: { rolId },
      include: { rol: true },
    });

    await this.bitacoraService.registrar(
      adminId,
      'CAMBIO_ROL',
      `Rol del usuario ${usuario.usuario} cambiado a ${rol.nombre}`,
    );

    return usuarioActualizado;
  }
}
