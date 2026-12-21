import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { RolePermission } from './role-permissions.js'

@Entity({ name: 'permissions' })
export class Permissions {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'varchar', length: 100, unique: true })
    name: string;

    @Column({ type: 'varchar', length: 255, nullable: true })
    description: string | null;

    //Status apakah permission sedang aktif digunakan
    @Column({ type: 'boolean', default: true })
    isActive: boolean;

    //Relasi One-to-Many ke tabel pivot `role_permissions` (daftar role yang memiliki permission ini)
    @OneToMany(
        () => RolePermission,
        (rolePermissions) => rolePermissions.permissions,
    )
    roles: Relation<RolePermission[]>;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;

    @DeleteDateColumn({ name: 'deleted_at', nullable: true })
    deletedAt: Date | null;
}