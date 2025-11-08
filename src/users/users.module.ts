import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule, JwtModuleOptions } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import type { StringValue } from 'ms';
import { AuthConfig } from 'src/config/auth.config';
import { TypedConfigService } from 'src/config/typed-config.service';

import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { User } from './entities/user.entity';
import { AuthGuard } from './guards/auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { PasswordService } from './password/password.service';
import { UserService } from './user/user.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: TypedConfigService): JwtModuleOptions => {
        const authConfig = configService.get<AuthConfig>('auth');

        return {
          secret: authConfig?.jwt.secret,
          signOptions: {
            expiresIn: (authConfig?.jwt.expiresIn || '1h') as StringValue,
          },
        };
      },
    }),
  ],
  providers: [
    PasswordService,
    UserService,
    AuthService,
    AuthGuard,
    RolesGuard,
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
  controllers: [AuthController],
})
export class UsersModule {}
