import { Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Response } from 'express';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AuthService } from '../auth.service';
import { OAuthService } from '../../auth/oauth.service';

@ApiTags('auth')
@Controller('auth')
export class OAuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly oauthService: OAuthService,
  ) {}

  @Get('oauth/login')
  @ApiOperation({ summary: 'Iniciar flujo de autenticación OAuth' })
  @UseGuards(AuthGuard('oauth2'))
  async oauthLogin() {
    // Este método simplemente inicia el flujo OAuth
    // La autenticación real se maneja en la estrategia
  }

  @Get('oauth/callback')
  @ApiOperation({ summary: 'Callback de autenticación OAuth' })
  @UseGuards(AuthGuard('oauth2'))
  async oauthCallback(@Req() req: any, @Res() res: Response) {
    // El usuario ya está autenticado a través de la estrategia OAuth
    const user = await this.oauthService.validateOAuthLogin(req.user);

    // Generar token JWT para el usuario
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.authService.generateJwtToken(payload);

    // Devolver el token y la información del usuario
    res.redirect(`${process.env.CLIENT_URL || 'http://localhost:5173'}?token=${accessToken}`);
  }

  @Post('oauth/logout')
  @ApiOperation({ summary: 'Cerrar sesión OAuth' })
  async oauthLogout(@Res() res: Response) {
    // En OAuth2, la "cerrar sesión" implica redirigir al usuario al endpoint de logout del proveedor
    // Por ahora, simplemente redirigimos al frontend
    res.clearCookie('access_token'); // Limpiar cookie si se usa
    res.json({ message: 'Sesión cerrada correctamente' });
  }
}