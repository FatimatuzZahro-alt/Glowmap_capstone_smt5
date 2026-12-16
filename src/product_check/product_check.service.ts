import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not, IsNull } from 'typeorm';
import { Ingredient } from '../ingredients/entity/entity-ingredients.js';
import { SkinCheck } from '../skin_check/entity/entity-skin_check.js';
import { Profile } from '../profile/entity/entity_profile.js';
import { RuleEngineService } from '../rule-engine/rule-engine.service.js';
import { CheckProductDto } from './dto/check-product.dto.js';
import type { RemovedReason } from '../skin_check/skin-check.constants.js';

@Injectable()
export class ProductCheckService {
    constructor(
        @InjectRepository(Ingredient)
        private readonly ingredientRepo: Repository<Ingredient>,
        @InjectRepository(Profile)
        private readonly profileRepo: Repository<Profile>,
        @InjectRepository(SkinCheck)
        private readonly skinCheckRepo: Repository<SkinCheck>,
        private readonly ruleEngine: RuleEngineService,
    ) {}

    // samakan bentuk teks: huruf kecil, spasi rapi, titik di akhir dibuang
    // ("Alcohol Denat." dan "alcohol denat" dianggap sama)
    private clean(text: string) {
        return text.toLowerCase().replace(/\s+/g, ' ').replace(/\.+$/, '').trim();
    }

    // pecah teks komposisi menjadi daftar nama bahan
    private tokenize(composition: string): string[] {
        return composition
            .replace(/\([^)]*\)/g, ' ') // buang isi kurung, misal "(Water)"
            .split(/[,;\n•·]+/) // pemisah antar bahan
            .map((token) => this.clean(token.replace(/[\d.]+\s*%/g, ''))) // buang angka persen
            .filter(Boolean);
    }

    // alergi pengguna diambil dari Cek Kulit terakhir yang lengkap
    private async getLatestQuestionnaire(userId: string) {
        const profile = await this.profileRepo.findOne({ where: { userId } });
        if (!profile) throw new NotFoundException('Profil tidak ditemukan');

        const latest = await this.skinCheckRepo.findOne({
            where: { profileId: profile.id, questionnaire: Not(IsNull()) },
            order: { createdAt: 'DESC' },
            select: { id: true, questionnaire: true },
        });
        return latest?.questionnaire ?? null;
    }

    private warningMessage(name: string, reason: RemovedReason) {
        if (reason === 'allergy') {
            return `Produk mengandung ${name} yang tidak cocok untuk Anda berdasarkan riwayat alergi.`;
        }
        const kondisi = reason === 'pregnancy' ? 'hamil' : 'menyusui';
        return `Produk mengandung ${name} yang tidak disarankan saat ${kondisi}.`;
    }

    async check(userId: string, dto: CheckProductDto) {
        const questionnaire = await this.getLatestQuestionnaire(userId);

        // peta "nama atau alias" -> bahan. Tabel ingredients kecil (hanya bahan aktif/alergen)
        const all = await this.ingredientRepo.find();
        const lookup = new Map<string, Ingredient>();
        for (const ingredient of all) {
            for (const name of [ingredient.name, ...(ingredient.aliases ?? [])]) {
                lookup.set(this.clean(name), ingredient);
            }
        }

        // cocokkan tiap kata di teks. Yang tidak terdaftar otomatis diabaikan (sesuai dokumen)
        const detected = new Map<string, Ingredient>();
        for (const token of this.tokenize(dto.composition)) {
            const ingredient = lookup.get(token);
            if (ingredient) detected.set(ingredient.id, ingredient);
        }

        // periksa tiap bahan terdeteksi dengan aturan alergi/hamil/menyusui
        const warnings: { ingredient: string; aliases: string[]; reason: RemovedReason; message: string }[] = [];
        if (questionnaire) {
            for (const ingredient of detected.values()) {
                const reason = this.ruleEngine.removalReason(ingredient, questionnaire);
                if (reason) {
                    warnings.push({
                        ingredient: ingredient.name,
                        // Flutter memakai nama dan alias ini untuk menyorot teks merah
                        aliases: ingredient.aliases ?? [],
                        reason,
                        message: this.warningMessage(ingredient.name, reason),
                    });
                }
            }
        }

        // no_match = tidak ada bahan aktif yang dikenali (statusku, bukan dari dokumen),
        // supaya pengguna tidak dikira "cocok" padahal tidak ada yang diperiksa
        const status =
            detected.size === 0 ? 'no_match' : warnings.length > 0 ? 'warning' : 'safe';

        return {
            status,
            // false = pengguna belum pernah Cek Kulit, jadi alergi belum bisa diperiksa
            allergyChecked: questionnaire !== null,
            detected: [...detected.values()].map((i) => ({
                id: i.id, name: i.name, benefit: i.benefit ?? null,
            })),
            warnings,
        };
    }
}