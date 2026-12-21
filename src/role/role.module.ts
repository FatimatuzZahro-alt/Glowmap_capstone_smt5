import { Module } from '@nestjs/common';
import { RoleService } from './role.service.js';
import { RoleController } from './role.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Role } from './entity/role-entity.js';
import { UserRole } from './entity/role-entity.js';
import { User } from '../auth/entity/entity-auth.js';
import { RolePermission } from '../permissions/entity/role-permissions.js';
import { Permissions } from '../permissions/entity/permissions.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Role,
      UserRole,
      RolePermission,
      User,
      Permissions,
    ])
  ],
  providers: [RoleService],
  controllers: [RoleController]
})
export class RoleModule {}
