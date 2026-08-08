import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Req,
  ParseIntPipe,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { HorariosService } from './horarios.service';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('api/horarios')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class HorariosController {
  constructor(private horariosService: HorariosService) {}

  @Post()
  @Roles('Administrador', 'Médico')
  async crearHorario(
    @Req() req: any,
    @Body()
    body: {
      medicoId?: number;
      fecha: string;
      horaInicio: string;
      horaFin: string;
      cuposDisponibles: number;
    },
  ) {
    return this.horariosService.crearHorario(req.user, body);
  }

  @Put(':id')
  @Roles('Administrador', 'Médico')
  async modificarHorario(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { fecha?: string; horaInicio?: string; horaFin?: string; cuposDisponibles?: number },
  ) {
    return this.horariosService.modificarHorario(req.user, id, body);
  }

  @Delete(':id')
  @Roles('Administrador', 'Médico')
  async eliminarHorario(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    return this.horariosService.eliminarHorario(req.user, id);
  }

  @Get()
  @Roles('Administrador', 'Médico', 'Paciente')
  async consultarHorarios(
    @Query('medicoId') medicoId?: number,
    @Query('fecha') fecha?: string,
    @Query('disponibles') disponibles?: string,
  ) {
    return this.horariosService.consultarHorarios({
      medicoId,
      fecha,
      soloDisponibles: disponibles === 'true',
    });
  }
}
