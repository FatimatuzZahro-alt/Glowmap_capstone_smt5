import { Entity, Column, PrimaryGeneratedColumn, Index, JoinColumn, ManyToOne, UpdateDateColumn, CreateDateColumn} from 'typeorm';
import { Profile } from '../../profile/entity/entity_profile.js';
import type { Relation } from 'typeorm';
import type { processStatus as ProcessStatus, Questionnaire, SkinType, Recommendation} from '../skin-check.constants.js';

@Entity('skin_checks')
export class SkinCheck {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Index()
    @Column({ type: 'uuid', name: 'profile_id' })
    profileId: string;

    //relasi untuk cek kulit ikut terhaous kalau profilnya di hapus
    @ManyToOne(() => Profile, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'profile_id'})
    profile: Relation<Profile>;

    //yg di simpan cuman url dari supabase storage nya di db, foto nya engga
    @Column({ type: 'varchar', length: 500, name: 'photo_url', nullable: true })
    photoUrl: string | null;

    //hasil AI. Null selama status ,msih processing
    @Column({ type: 'varchar', length: 20, name: 'skin_type', nullable: true })
    skinType: SkinType | null;

    @Column({ type: 'varchar', length: 30, name: 'acne_severity', nullable: true })
    acneSeverity: string | null;

    @Column({ type: 'varchar', length: 20, name: 'process_status', default: 'processing' })
    processStatus: ProcessStatus;

    //seluruh jwbn kuisionaer dlm satu koom, null = belum diisi
    @Column({ type: 'jsonb', nullable: true })
    questionnaire: Questionnaire | null;

    //hasil rule engine (bahan aktif, peringatan) 
    @Column({ type: 'jsonb', nullable: true })
    recommendation: Recommendation | null;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;   

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}