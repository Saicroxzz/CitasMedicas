import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { formatNombreCompleto } from '../auth/jwt.strategy';

@Injectable()
export class BitacoraService {
  constructor(private prisma: PrismaService) {}

  async registrar(usuarioId: number | null, accion: string, detalle: string) {
    return this.prisma.tGBitacora.create({
      data: {
        usuarioId,
        accion,
        detalle,
      },
    });
  }

  async obtenerTodos() {
    const logs = await this.prisma.tGBitacora.findMany({
      include: {
        usuario: {
          select: {
            id: true,
            primerNombre: true,
            segundoNombre: true,
            primerApellido: true,
            segundoApellido: true,
            correo: true,
            rol: true,
          },
        },
      },
      orderBy: { fechaCreacion: 'desc' },
      take: 200,
    });

    return logs.map((log) => ({
      ...log,
      usuario: log.usuario
        ? {
            ...log.usuario,
            nombre: formatNombreCompleto(log.usuario),
          }
        : null,
    }));
  }
}
