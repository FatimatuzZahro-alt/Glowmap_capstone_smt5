import { Module } from '@nestjs/common';
import { PermissionsController } from './permissions.controller.js';
import { PermissionsService } from './permissions.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Permissions } from './entity/permissions.entity.js';
import { RolePermission } from './entity/role-permissions.js';

@Module({
  imports: [TypeOrmModule.forFeature([Permissions, RolePermission])],
  controllers: [PermissionsController],
  providers: [PermissionsService],
  exports: [PermissionsService, TypeOrmModule]
})
export class PermissionsModule {}
