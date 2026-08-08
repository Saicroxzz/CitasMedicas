import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { BitacoraService } from './bitacora.service';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('api/bitacora')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class BitacoraController {
  constructor(private bitacoraService: BitacoraService) {}

  @Get()
  @Roles('Administrador')
  async obtenerBitacora() {
    return this.bitacoraService.obtenerTodos();
  }
}
