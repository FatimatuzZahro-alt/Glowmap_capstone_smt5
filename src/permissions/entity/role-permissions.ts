import { Permissions } from './permissions.entity.js';
import { Entity, JoinColumn, ManyToOne, PrimaryColumn} from 'typeorm';
import { Role } from '../../role/entity/role-entity.js';
import type { Relation } from 'typeorm';



@Entity({ name: 'role_permissions' })
export class RolePermission {
    @PrimaryColumn({ name: 'role_id', type: 'uuid' })
    roleId: string;

    @PrimaryColumn({ name: 'permissions_id', type: 'uuid' })
    permissionId: string;

    @ManyToOne(() => Role, (role) => role.permissions, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'role_id' })
    role: Relation<Role>;

    @ManyToOne(() => Permissions, (permissions) => permissions.roles, {
        onDelete: 'CASCADE',
    })

    @JoinColumn({ name: 'permissions_id' })
    permissions: Relation<Permissions>;
}