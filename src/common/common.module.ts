import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../auth/entity/entity-auth.js';
import { PermissionsGuard } from './guards/permissions.guard.js';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [PermissionsGuard],
  exports: [PermissionsGuard, TypeOrmModule],
})
export class CommonModule {}