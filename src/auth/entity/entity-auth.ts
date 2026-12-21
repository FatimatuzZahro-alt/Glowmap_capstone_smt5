import { Entity, PrimaryGeneratedColumn, Column, OneToOne, CreateDateColumn, OneToMany } from 'typeorm';
import type { Relation } from 'typeorm';
import { Profile } from '../../profile/entity/entity_profile.js';
import { UserRole } from '../../role/entity/UserRole-entity.js';

@Entity('users')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'varchar', length: 150 })
    name: string;

    @Column({ type: 'varchar', length: 150, unique: true })
    email: string;

    // select: false = password tidak ikut terambil saat query biasa,
    // jadi tidak bocor ke response. Hanya diambil secara eksplisit saat login
    @Column({ type: 'varchar', length: 255, select: false })
    password: string;

    //kalo login nya gagal terus akun nya bakal ke blokir sementara
    @Column({ type: 'int', name: 'failed_attempts', default: 0})
    failedAttempts: number;

    //selama akun di blokir, user tidak bisa login. lockedUntil = null artinya akun tidak di blokir
    @Column({ type: 'timestamp', name: 'locked_until', nullable: true })
    lockedUntil: Date | null;

    @OneToOne(() => Profile, (profile) => profile.user)
    profile: Relation<Profile>;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @OneToMany(() => UserRole, (userRole) => userRole.user)
    roles: Relation<UserRole[]>;
}