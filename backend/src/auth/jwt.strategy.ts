import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service';

export function formatNombreCompleto(user: {
  primerNombre: string;
  segundoNombre?: string | null;
  primerApellido: string;
  segundoApellido?: string | null;
}): string {
  return [user.primerNombre, user.segundoNombre, user.primerApellido, user.segundoApellido]
    .filter(Boolean)
    .join(' ');
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'super_secret_unitropico_key_2026',
    });
  }

  async validate(payload: any) {
    const user = await this.prisma.tGUsuario.findUnique({
      where: { id: payload.sub },
      include: { rol: true },
    });

    if (!user || user.estado !== 'Activo' || user.deletedAt) {
      throw new UnauthorizedException('Usuario inactivo o no autorizado');
    }

    const nombreCompleto = formatNombreCompleto(user);

    return {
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
      rol: user.rol.nombre,
      rolId: user.rolId,
    };
  }
}
