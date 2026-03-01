import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { OAuthController } from './controllers/oauth.controller';
import { AuthService } from './auth.service';
import { OAuthService } from './oauth.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { OAuth2Strategy } from './strategies/oauth.strategy';

@Module({
	imports: [
		UsersModule,
		PassportModule,
		JwtModule.register({
			secret: process.env.JWT_SECRET || 'medassets-dev-secret',
			signOptions: { expiresIn: '1h' },
		}),
	],
	controllers: [AuthController, OAuthController],
	providers: [AuthService, OAuthService, JwtStrategy, OAuth2Strategy],
	exports: [AuthService, OAuthService],
})
export class AuthModule {}
