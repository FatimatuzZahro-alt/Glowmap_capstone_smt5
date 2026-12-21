import { Injectable } from '@nestjs/common';
import { CreateRoleDto } from './dto/create-role.js';
import { UpdateRole } from './dto/update-role.js';

@Injectable()
export class RoleService {
    removePermission(id: string, permissionId: string) {
        throw new Error('Method not implemented.');
    }
    assignPermission(id: string, permissionId: string) {
        throw new Error('Method not implemented.');
    }
    getUsers(id: string) {
        throw new Error('Method not implemented.');
    }
    remove(id: string) {
        throw new Error('Method not implemented.');
    }
    update(id: string, role: UpdateRole) {
        throw new Error('Method not implemented.');
    }
    create(role: CreateRoleDto) {
        throw new Error('Method not implemented.');
    }
    findById(id: string) {
        throw new Error('Method not implemented.');
    }
    findAll() {
        throw new Error('Method not implemented.');
    }
}
