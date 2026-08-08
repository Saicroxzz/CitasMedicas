import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('api/auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  async register(
    @Body()
    body: {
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
    },
  ) {
    return this.authService.registrar(body);
  }

  @Post('login')
  async login(@Body() body: { usuarioOCorreo: string; contrasena: string }) {
    return this.authService.login(body);
  }

  @Post('forgot-password')
  async forgotPassword(@Body() body: { correo: string }) {
    return this.authService.solicitarRecuperacion(body.correo);
  }

  @Post('reset-password')
  async resetPassword(@Body() body: { token: string; nuevaContrasena: string }) {
    return this.authService.restablecerContrasena(body);
  }
}
