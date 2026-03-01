import { Injectable } from '@nestjs/common';
import { UsersService } from '../../users/users.service';
import { OAuthProfile } from './strategies/oauth.strategy';

@Injectable()
export class OAuthService {
  constructor(private readonly usersService: UsersService) {}

  async validateOAuthLogin(profile: OAuthProfile) {
    // Buscar si ya existe un usuario con este ID de proveedor OAuth
    let user = await this.usersService.findByProviderId(profile.id);

    if (!user) {
      // Si no existe, buscar por email
      user = await this.usersService.findByEmail(profile.email);

      if (!user) {
        // Si tampoco existe por email, crear uno nuevo
        user = await this.usersService.create({
          email: profile.email,
          firstName: profile.firstName || profile.name?.givenName || '',
          lastName: profile.lastName || profile.name?.familyName || '',
          password: '', // No se necesita contraseña para OAuth
          role: profile.role || 'TECHNICIAN',
          providerId: profile.id, // Guardar el ID del proveedor
        });
      } else {
        // Si existe por email, actualizar con el ID del proveedor
        user = await this.usersService.update(user.id, {
          providerId: profile.id,
        });
      }
    }

    return user;
  }
}