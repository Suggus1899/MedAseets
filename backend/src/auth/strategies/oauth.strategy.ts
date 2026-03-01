import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-oauth2';

export interface OAuthProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role?: string;
  [key: string]: any;
}

@Injectable()
export class OAuth2Strategy extends PassportStrategy(Strategy, 'oauth2') {
  constructor() {
    super({
      authorizationURL: process.env.OAUTH_AUTHORIZATION_URL || 'http://localhost:8080/realms/medassets/protocol/openid-connect/auth',
      tokenURL: process.env.OAUTH_TOKEN_URL || 'http://localhost:8080/realms/medassets/protocol/openid-connect/token',
      clientID: process.env.OAUTH_CLIENT_ID || 'medassets-client',
      clientSecret: process.env.OAUTH_CLIENT_SECRET || 'your-client-secret',
      callbackURL: process.env.OAUTH_CALLBACK_URL || 'http://localhost:3000/auth/callback',
      scope: ['openid', 'profile', 'email'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: OAuthProfile,
    done: VerifyCallback,
  ): Promise<any> {
    try {
      // Mapear el perfil OAuth al formato de usuario de MedAssets
      const user = {
        id: profile.id,
        email: profile.email,
        firstName: profile.firstName || profile.name?.givenName || '',
        lastName: profile.lastName || profile.name?.familyName || '',
        role: profile.role || 'TECHNICIAN', // Rol por defecto
        accessToken,
        refreshToken,
      };

      done(null, user);
    } catch (error) {
      done(error, null);
    }
  }
}