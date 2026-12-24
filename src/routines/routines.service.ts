import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not, IsNull } from 'typeorm';
import { SkinCheck } from '../skin_check/entity/entity-skin_check.js';
import { Profile } from '../profile/entity/entity_profile.js';
import {
    PERIODS,
    ROUTINE_TEMPLATE,
    resolveSkinType,
} from './routines.constans.js';
import type { Period, RoutineStep } from './routines.constans.js';

@Injectable()
export class RoutinesService {
    constructor(
        @InjectRepository(SkinCheck)
        private readonly skinCheckRepo: Repository<SkinCheck>,
        @InjectRepository(Profile)
        private readonly profileRepo: Repository<Profile>,
    ) {}

    async getRoutine(userId: string, period?: Period) {
        const profile = await this.profileRepo.findOne({ where: { userId } });
        if (!profile) throw new NotFoundException('Profil tidak ditemukan');

        // rutinitas bersumber dari Cek Kulit terakhir yang sudah lengkap
        const latest = await this.skinCheckRepo.findOne({
            where: { profileId: profile.id, questionnaire: Not(IsNull()) },
            order: { createdAt: 'DESC' },
            select: { id: true, skinType: true, createdAt: true },
        });
        if (!latest) {
            throw new NotFoundException('Belum ada Cek Kulit. Lakukan Cek Kulit terlebih dahulu');
        }

        // pilih template sesuai tipe kulit (tipe tidak dikenal -> template default)
        const skinType = resolveSkinType(latest.skinType);

        const periods: readonly Period[] = period ? [period] : PERIODS;
        const routines: Record<string, RoutineStep[]> = {};
        for (const p of periods) {
            // nomor urut ditambahkan di sini supaya Flutter tinggal menampilkan
            routines[p] = ROUTINE_TEMPLATE[skinType][p].map((step, index) => ({
                order: index + 1,
                ...step,
            }));
        }

        return {
            basedOn: { skinCheckId: latest.id, skinType, checkedAt: latest.createdAt },
            routines,
        };
    }
}