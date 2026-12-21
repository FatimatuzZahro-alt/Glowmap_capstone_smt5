import { Controller,
        Body,
        Get,
        Post,
        Put,
        Patch,
        Param,
        ParseUUIDPipe,
        Delete,
        UseGuards
 } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CreateRoleDto } from './dto/create-role.js';
import { RoleService } from './role.service.js';
import { UpdateRole } from './dto/update-role.js';
import { AssignPermission } from './dto/assign-permission.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';

@Controller('role')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions('role.manage')
export class RoleController {
    constructor(private readonly rolesService: RoleService) {}

    //melihat semua role
    @Get()
    findAall() {
        return this.rolesService.findAll();
    }

    //melihat detail role berdasarkan UUID
    @Get(':id')
    findOne(@Param('id', new ParseUUIDPipe()) id:string) {
        return this.rolesService.findById(id);
    }

    //bikin role baru
    @Post()
    create(@Body() role: CreateRoleDto) {
        return this.rolesService.create(role);
    }

    //Put/roles/:id    update data role
    @Put('id')
    update(
        @Param('id', new ParseUUIDPipe()) id: string,
        @Body() role: UpdateRole,
    ) {
        return this.rolesService.update(id, role);
    }

    // PATCH /roles/:id -> Memperbarui sebagian data role
    @Patch(':id')
    patch(
        @Param('id', new ParseUUIDPipe()) id: string,
        @Body() role: UpdateRole,
    ) {
        return this.rolesService.update(id, role);
    }

    // DELETE /roles/:id -> Menghapus role (soft delete)
    @Delete(':id')
    remove(@Param('id', new ParseUUIDPipe()) id: string) {
        return this.rolesService.remove(id);
    }

    // GET /roles/:id/users -> Melihat semua user yang memiliki role ini
    @Get(':id/users')
    getUsers(@Param('id', new ParseUUIDPipe()) id: string) {
        return this.rolesService.getUsers(id);
    }

    //POST /ules/:id/users/:userId   menambahkan user ke role ini
    @Post(':id/permissions')
    assignPermissionByBody(
        @Param('id', new ParseUUIDPipe()) id: string,
        @Body() dto: AssignPermission,
    ) {
        return this.rolesService.assignPermission(id, dto.permissionId);
    }

    // POST /roles/:id/permissions/:permissionId -> Alternatif menambahkan permission ke role via URL param
    @Post(':id/permissions/:permissionId')
    assignPermission(
        @Param('id', new ParseUUIDPipe()) id: string,
        @Param('permissionId', new ParseUUIDPipe()) permissionId: string,
    ) {
        return this.rolesService.assignPermission(id, permissionId);
    }

    // DELETE /roles/:id/permissions/:permissionId -> Mencabut permission dari role
    @Delete(':id/permissions/:permissionId')
    removePermission(
        @Param('id', new ParseUUIDPipe()) id: string,
        @Param('permissionId', new ParseUUIDPipe()) permissionId: string,
    ) {
        return this.rolesService.removePermission(id, permissionId);
    }
}
