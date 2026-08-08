import {
  Controller,
  Get,
  Put,
  Patch,
  Param,
  Query,
  Body,
  UseGuards,
  Req,
  ParseIntPipe,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UsuariosService } from './usuarios.service';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('api/usuarios')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class UsuariosController {
  constructor(private usuariosService: UsuariosService) {}

  @Get()
  @Roles('Administrador')
  async obtenerUsuarios(
    @Query('nombre') nombre?: string,
    @Query('correo') correo?: string,
    @Query('rol') rol?: string,
    @Query('estado') estado?: string,
  ) {
    return this.usuariosService.obtenerUsuarios({ nombre, correo, rol, estado });
  }

  @Get('medicos')
  @Roles('Administrador', 'Médico', 'Paciente')
  async obtenerMedicos() {
    return this.usuariosService.obtenerMedicos();
  }

  @Put(':id')
  @Roles('Administrador')
  async editarUsuario(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body()
    body: {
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
    return this.usuariosService.editarUsuario(req.user.id, id, body);
  }

  @Patch(':id/estado')
  @Roles('Administrador')
  async cambiarEstado(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body('estado') estado: string,
  ) {
    return this.usuariosService.cambiarEstado(req.user.id, id, estado);
  }

  @Patch(':id/rol')
  @Roles('Administrador')
  async cambiarRol(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body('rolId', ParseIntPipe) rolId: number,
  ) {
    return this.usuariosService.cambiarRol(req.user.id, id, rolId);
  }
}
