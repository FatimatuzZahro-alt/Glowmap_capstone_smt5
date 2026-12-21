import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    OneToMany,
    CreateDateColumn,
    UpdateDateColumn,
    DeleteDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm'
import { UserRole } from './UserRole-entity.js'
import { RolePermission } from '../../permissions/entity/role-permissions.js'


@Entity({ name: 'roles' })
export class Role {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'varchar', length: 100, unique: true })
    name: string;

    @Column({ type: 'varchar', length: 255, nullable: true })
    description: string | null;

    //menandakan peran sedang aktif
    @Column({ type: 'boolean', default: true })
    isActive: boolean;

    //Relasi one to many ke tabel pivot 'user_roles (daftar user yang memiliki role ini)
    @OneToMany(() => UserRole, (userRole) => userRole.role)
    users:Relation<UserRole[]>;

    //relasi one yo many ke tabel pivot role_permission (daftar permission milik role ini)
    @OneToMany(
        () => RolePermission,
        (rolePermission) => rolePermission.role,
    )
    permissions: Relation<RolePermission[]>;

    //waktu pertama kali dibuat
    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    //waktu terakhir data di perbarui
    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;

    //waktu soft-delete
    @DeleteDateColumn({ name: 'deleted_at', nullable: true })
    deletedAt: Date | null;
}



export { UserRole };
