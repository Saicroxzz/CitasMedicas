import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
  Req,
  ParseIntPipe,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CitasService } from './citas.service';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('api/citas')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class CitasController {
  constructor(private citasService: CitasService) {}

  @Post()
  @Roles('Paciente', 'Administrador')
  async agendarCita(
    @Req() req: any,
    @Body() body: { horarioId: number; pacienteId?: number },
  ) {
    return this.citasService.agendarCita(req.user, body);
  }

  @Patch(':id/cancelar')
  @Roles('Paciente', 'Médico', 'Administrador')
  async cancelarCita(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { motivoCancelacion: string },
  ) {
    return this.citasService.cancelarCita(req.user, id, body);
  }

  @Get()
  @Roles('Paciente', 'Médico', 'Administrador')
  async consultarHistorial(
    @Req() req: any,
    @Query('fecha') fecha?: string,
    @Query('estado') estado?: string,
    @Query('medicoId') medicoId?: number,
  ) {
    return this.citasService.consultarHistorial(req.user, { fecha, estado, medicoId });
  }
}
