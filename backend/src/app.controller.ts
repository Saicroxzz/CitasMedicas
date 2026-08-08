import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  getHealth() {
    return {
      sistema: 'Dispensario Unitrópico — API de Agendamiento de Citas Médicas',
      estado: 'Online',
      endpointsDisponibles: [
        'POST /api/auth/login',
        'POST /api/auth/register',
        'POST /api/auth/forgot-password',
        'GET /api/usuarios',
        'GET /api/usuarios/medicos',
        'GET /api/horarios',
        'GET /api/citas',
        'GET /api/bitacora',
      ],
    };
  }
}
