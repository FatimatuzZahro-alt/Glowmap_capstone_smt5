import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Profile } from '../profile/entity/entity_profile.js';
import { SkinCheck } from './entity/entity-skin_check.js';
import { IsNull, Not, Repository } from 'typeorm';
import { CreateSkinCheckDto } from './dto/create-skin-check.dto.js';
import { Questionnaire } from './skin-check.constants.js';
import { QuestionnaireDto } from './dto/quisioner.dto.js';

@Injectable()
export class SkinCheckService {
    constructor(
        @InjectRepository(SkinCheck)
        private readonly skinCheckRepo: Repository<SkinCheck>,
        @InjectRepository(Profile)
        private readonly profileRepo: Repository<Profile>,
    ) {}

    //ambil id profil dari id user yang login
    private async getProfileId(userId: string) {
        const profile = await this.profileRepo.findOne({ where: { userId }});
        if (!profile) { throw new NotFoundException('Profil tidak ditemukan'); }
        return profile?.id;
    }

    //cari cek kulit milik profile ini saja
    private async findOwened(userId: string, id: string) {
        const profileId = await this.getProfileId(userId);
        const skinCheck = await this.skinCheckRepo.findOne({ where: { id, profileId }});
        if (!skinCheck) throw new NotFoundException('Cek kulit tidak ditemukan');
        return skinCheck;
    }

    async create(userId: string, dto: CreateSkinCheckDto) {
        const profilId = await this.getProfileId(userId);
        const skinCheck = this.skinCheckRepo.create({ 
            profileId: profilId,
            photoUrl: dto.photoUrl ?? null,
            processStatus: 'processing',
        });
        const saved = await this.skinCheckRepo.save(skinCheck);
        return { id: saved.id, processStatus: saved.processStatus };   
    }

    async submitQuestionnaire(userId: string, id: string, dto: QuestionnaireDto) {
        const skinCheck = await this.findOwened(userId, id);

        //jwbn dikunci agar riwayat tdk berubah
        if (skinCheck.questionnaire) {
            throw new Error('Kuisioner sudah dikirim, tidak bisa diubah');
        }

        //tidak bisa kalau dipilih bareng alergi lain
        if (dto.allergies.includes('Tidak Ada') && dto.allergies.length > 1) {
            throw new BadRequestException('"Tidak Ada" tidak bisa dipilih bersama alergi lain');
        }

        const questionnare: Questionnaire = {
            ageRange: dto.ageRange,
            sensitive: dto.sensitive,
            complaints: dto.complaints,
            // default "Umum" supaya model ML tidak error (sesuai dokumen)
            acneType: dto.acneType ?? 'Umum',
            pregnant: dto.pregnant,
            breastfeeding: dto.breastfeeding,
            allergies: dto.allergies,
        };

        skinCheck.questionnaire = questionnare;
        await this.skinCheckRepo.save(skinCheck);

        //disini nanti Rule Engine di panggil
        return {
            id: skinCheck.id,
            processStatus: skinCheck.processStatus,
            questionnare,
        };
        
    }

    //riwayat: satu query, tanpa joim, dan tanpa foto
    async findAll(userId: string) {
        const profileId = await this.getProfileId(userId);
        return this.skinCheckRepo.find({
            //hanya cek kulit yang kuisionernya sudah diisi
            where: { profileId, questionnaire: Not(IsNull()) },
            select: {
                id: true, skinType: true, acneSeverity: true,
                processStatus: true, createdAt: true,
            },
            order: { createdAt: 'DESC' },
        });
    }

    // detail read-only, tanpa photoUrl (sesuai dokumen)
    async findOne(userId: string, id: string) {
        const profileId = await this.getProfileId(userId);
        const skinCheck = await this.skinCheckRepo.findOne({
            where: { id, profileId },
            select: {
                id: true, skinType: true, acneSeverity: true, processStatus: true,
                questionnaire: true, recommendation: true, createdAt: true,
            },
        });
        if (!skinCheck) throw new NotFoundException('Cek Kulit tidak ditemukan');
        return skinCheck;
    }

    async remove(userId: string, id: string) {
        const profileId = await this.getProfileId(userId);
        const result = await this.skinCheckRepo.delete({ id, profileId });
        if (result.affected === 0) {
            throw new NotFoundException('Cek Kulit tidak ditemukan');
        }
        return { message: 'Cek Kulit berhasil dihapus' };
    }
}