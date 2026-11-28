import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Profile } from './entity/entity_profile.js';
import { UpdateReminderDto } from './dto/update-reminder.js';

@Injectable()
export class ProfilesService {
    constructor(
        @InjectRepository(Profile)
        private readonly profileRepository: Repository<Profile>,
    ) {}

    // ambil profil milik akun. Kalau belum ada (akun lama sebelum fitur ini), dibuatkan otomatis
    private async getOrCreate(userId: string): Promise<Profile> {
        const existing = await this.profileRepository.findOne({
            where: { userId },
            relations: { user: true }, // password tidak ikut karena select: false
        });
        if (existing) return existing;

        await this.profileRepository.save(this.profileRepository.create({ userId }));
        return this.profileRepository.findOneOrFail({
            where: { userId },
            relations: { user: true },
        });
    }

    findMine(userId: string): Promise<Profile> {
        return this.getOrCreate(userId);
    }

    // tombol "Aktifkan Pengingat Skincare" (On/Off)
    async setReminder(userId: string, dto: UpdateReminderDto): Promise<Profile> {
        const profile = await this.getOrCreate(userId);
        profile.reminderEnables = dto.enabled;
        return await this.profileRepository.save(profile);
    }
}