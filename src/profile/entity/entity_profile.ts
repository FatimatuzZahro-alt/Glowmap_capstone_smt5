import {
    Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn,
    CreateDateColumn, UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { User } from '../../auth/entity/entity-auth.js';

@Entity('profiles')
export class Profile {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    //fk ke users. unique artinya satu akun cuma punya satu profile
    @Column({ type:'uuid', name: 'user_id', unique: true })
    userId: string;

    //relasi 1:1, profile ikut ke hapus kalau akunnya di hapus
    @OneToOne(() => User, (user) => user.profile, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user: Relation<User>;

    //tombol "Aktifkan pengingat skincare"
    @Column({ type: 'boolean', name: 'reminder_enabled', default: false })
    reminderEnables: boolean;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
    reminderEnabled: boolean;
}
