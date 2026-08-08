import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { BitacoraService } from '../bitacora/bitacora.service';
import { formatNombreCompleto } from './jwt.strategy';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private bitacoraService: BitacoraService,
  ) {}

  async registrar(dto: {
    primerNombre: string;
    segundoNombre?: string;
    primerApellido: string;
    segundoApellido?: string;
    tipoDocumento?: string;
    numeroDocumento?: string;
    correo: string;
    usuario: string;
    contrasena: string;
    telefono?: string;
    programaAcademico?: string;
    habeasDataAccepted: boolean;
  }) {
    if (!dto.habeasDataAccepted) {
      throw new BadRequestException(
        'Debe aceptar la autorización de tratamiento de datos personales (Ley 1581/2012)',
      );
    }

    if (!dto.primerNombre || !dto.primerApellido) {
      throw new BadRequestException('El primer nombre y el primer apellido son obligatorios');
    }

    const correoNormalizado = dto.correo.trim().toLowerCase();
    if (!correoNormalizado.endsWith('@unitropico.edu.co')) {
      throw new BadRequestException(
        'El correo electrónico debe ser de dominio institucional (@unitropico.edu.co)',
      );
    }

    const existeCorreo = await this.prisma.tGUsuario.findUnique({
      where: { correo: correoNormalizado },
    });
    if (existeCorreo) {
      throw new BadRequestException('El correo institucional ya se encuentra registrado');
    }

    const existeUsuario = await this.prisma.tGUsuario.findUnique({
      where: { usuario: dto.usuario.trim() },
    });
    if (existeUsuario) {
      throw new BadRequestException('El nombre de usuario ya está en uso');
    }

    let rolPaciente = await this.prisma.tGRol.findUnique({
      where: { nombre: 'Paciente' },
    });

    if (!rolPaciente) {
      rolPaciente = await this.prisma.tGRol.create({
        data: { nombre: 'Paciente', descripcion: 'Estudiantes y personal dispensario' },
      });
    }

    const contrasenaHash = await bcrypt.hash(dto.contrasena, 10);

    const nuevoUsuario = await this.prisma.tGUsuario.create({
      data: {
        primerNombre: dto.primerNombre.trim(),
        segundoNombre: dto.segundoNombre ? dto.segundoNombre.trim() : null,
        primerApellido: dto.primerApellido.trim(),
        segundoApellido: dto.segundoApellido ? dto.segundoApellido.trim() : null,
        tipoDocumento: dto.tipoDocumento || 'CC',
        numeroDocumento: dto.numeroDocumento ? dto.numeroDocumento.trim() : null,
        correo: correoNormalizado,
        usuario: dto.usuario.trim(),
        contrasenaHash,
        estado: 'Activo',
        telefono: dto.telefono,
        programaAcademico: dto.programaAcademico,
        habeasDataAccepted: true,
        rolId: rolPaciente.id,
      },
      include: { rol: true },
    });

    const nombreCompleto = formatNombreCompleto(nuevoUsuario);

    await this.bitacoraService.registrar(
      nuevoUsuario.id,
      'REGISTRO',
      `Nuevo usuario registrado: ${nuevoUsuario.usuario} (${nombreCompleto} - ${nuevoUsuario.correo})`,
    );

    const tokenPayload = {
      sub: nuevoUsuario.id,
      usuario: nuevoUsuario.usuario,
      rol: nuevoUsuario.rol.nombre,
    };

    return {
      mensaje: 'Registro exitoso',
      token: this.jwtService.sign(tokenPayload),
      usuario: {
        id: nuevoUsuario.id,
        primerNombre: nuevoUsuario.primerNombre,
        segundoNombre: nuevoUsuario.segundoNombre,
        primerApellido: nuevoUsuario.primerApellido,
        segundoApellido: nuevoUsuario.segundoApellido,
        tipoDocumento: nuevoUsuario.tipoDocumento,
        numeroDocumento: nuevoUsuario.numeroDocumento,
        nombre: nombreCompleto,
        correo: nuevoUsuario.correo,
        usuario: nuevoUsuario.usuario,
        rol: { id: nuevoUsuario.rolId, nombre: nuevoUsuario.rol.nombre },
        telefono: nuevoUsuario.telefono,
        programaAcademico: nuevoUsuario.programaAcademico,
      },
    };
  }

  async login(dto: { usuarioOCorreo: string; contrasena: string }) {
    const input = dto.usuarioOCorreo.trim().toLowerCase();

    const user = await this.prisma.tGUsuario.findFirst({
      where: {
        OR: [{ correo: input }, { usuario: dto.usuarioOCorreo.trim() }],
        deletedAt: null,
      },
      include: { rol: true },
    });

    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    if (user.estado !== 'Activo') {
      throw new UnauthorizedException(
        'El usuario se encuentra Inactivo. Contacte al Administrador.',
      );
    }

    const passwordMatches = await bcrypt.compare(dto.contrasena, user.contrasenaHash);
    if (!passwordMatches) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const nombreCompleto = formatNombreCompleto(user);

    await this.bitacoraService.registrar(
      user.id,
      'LOGIN',
      `Inicio de sesión exitoso para el usuario ${user.usuario} (${nombreCompleto})`,
    );

    const tokenPayload = {
      sub: user.id,
      usuario: user.usuario,
      rol: user.rol.nombre,
    };

    return {
      token: this.jwtService.sign(tokenPayload),
      usuario: {
        id: user.id,
        primerNombre: user.primerNombre,
        segundoNombre: user.segundoNombre,
        primerApellido: user.primerApellido,
        segundoApellido: user.segundoApellido,
        tipoDocumento: user.tipoDocumento,
        numeroDocumento: user.numeroDocumento,
        nombre: nombreCompleto,
        correo: user.correo,
        usuario: user.usuario,
        rol: { id: user.rolId, nombre: user.rol.nombre },
        telefono: user.telefono,
        programaAcademico: user.programaAcademico,
      },
    };
  }

  async solicitarRecuperacion(correo: string) {
    const user = await this.prisma.tGUsuario.findUnique({
      where: { correo: correo.trim().toLowerCase() },
    });

    if (!user) {
      throw new NotFoundException('No existe un usuario con el correo especificado');
    }

    const token = Math.floor(100000 + Math.random() * 900000).toString();
    const expiraEn = new Date(Date.now() + 30 * 60 * 1000);

    await this.prisma.tMSolicitudRecuperacion.create({
      data: {
        usuarioId: user.id,
        token,
        expiraEn,
      },
    });

    await this.bitacoraService.registrar(
      user.id,
      'RECUPERAR_CONTRASENA_SOLICITUD',
      `Solicitud de recuperación de contraseña generada para ${user.correo}`,
    );

    return {
      mensaje: 'Código de recuperación generado (Simulación en pantalla)',
      codigoTemporal: token,
      expiraEnMinutes: 30,
    };
  }

  async restablecerContrasena(dto: { token: string; nuevaContrasena: string }) {
    const solicitud = await this.prisma.tMSolicitudRecuperacion.findUnique({
      where: { token: dto.token },
      include: { usuario: true },
    });

    if (!solicitud || solicitud.usado) {
      throw new BadRequestException('El código de recuperación es inválido o ya ha sido utilizado');
    }

    if (new Date() > solicitud.expiraEn) {
      throw new BadRequestException('El código de recuperación ha expirado (30 min max)');
    }

    const nuevaHash = await bcrypt.hash(dto.nuevaContrasena, 10);

    await this.prisma.$transaction([
      this.prisma.tGUsuario.update({
        where: { id: solicitud.usuarioId },
        data: { contrasenaHash: nuevaHash },
      }),
      this.prisma.tMSolicitudRecuperacion.update({
        where: { id: solicitud.id },
        data: { usado: true },
      }),
    ]);

    await this.bitacoraService.registrar(
      solicitud.usuarioId,
      'RECUPERAR_CONTRASENA_COMPLETADO',
      `Contraseña modificada exitosamente para el usuario ${solicitud.usuario.usuario}`,
    );

    return { mensaje: 'Contraseña actualizada exitosamente. Ya puede iniciar sesión.' };
  }
}
