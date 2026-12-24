import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entity/entity-auth.js';
import { Profile } from '../profile/entity/entity_profile.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { Role } from '../role/entity/role-entity.js';
import { UserRole } from '../role/entity/UserRole-entity.js'

@Module({
  imports: [
    // Profile didaftarkan karena register membuat profil lewat transaksi
    TypeOrmModule.forFeature([User, Profile, Role, UserRole]),
    // kunci rahasia dan masa berlaku token diambil dari .env
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
        // Number() mengubah teks dari .env menjadi angka, supaya dibaca sebagai DETIK
        signOptions: { expiresIn: Number(config.get('JWT_EXPIRES_IN')) || 604800 },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    // APP_GUARD = guard dipasang GLOBAL untuk semua endpoint
    { provide: APP_GUARD, useClass: JwtAuthGuard },
  ],
  exports: [AuthService]
})
export class AuthModule {}