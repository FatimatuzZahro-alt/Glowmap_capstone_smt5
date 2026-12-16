import { Injectable } from '@nestjs/common';
import type { Ingredient } from '../ingredients/entity/entity-ingredients.js';
import type {
    Questionnaire, RemovedIngredient, RemovedReason, RecommendationWarning,
} from '../skin_check/skin-check.constants.js';
import { ALLERGY_KEYWORDS, PREGNANCY_RESTRICTED } from './rule-engine.constants.js';

type IngredientLike = Pick<Ingredient, 'name' | 'aliases'>;

const normalize = (text: string) => text.trim().toLowerCase();

@Injectable()
export class RuleEngineService {
    // semua nama sebuah bahan (nama utama + alias), huruf kecil
    private namesOf(ingredient: IngredientLike) {
        return new Set([ingredient.name, ...(ingredient.aliases ?? [])].map(normalize));
    }

    // apakah salah satu nama bahan ini ada di daftar kata kunci?
    private hits(ingredient: IngredientLike, keywords: readonly string[]) {
        const names = this.namesOf(ingredient);
        return keywords.some((keyword) => names.has(normalize(keyword)));
    }

    // Kenapa bahan ini harus dibuang? null = aman.
    // Aturan ini mutlak dan menimpa hasil ML (sesuai dokumen)
    removalReason(ingredient: IngredientLike, q: Questionnaire): RemovedReason | null {
        const allergic = q.allergies.some(
            (allergy) => allergy !== 'Tidak Ada' && this.hits(ingredient, ALLERGY_KEYWORDS[allergy]),
        );
        if (allergic) return 'allergy';

        if ((q.pregnant || q.breastfeeding) && this.hits(ingredient, PREGNANCY_RESTRICTED)) {
            return q.pregnant ? 'pregnancy' : 'breastfeeding';
        }
        return null;
    }

    // Banner peringatan berdasarkan jawaban kuesioner
    buildWarnings(q: Questionnaire): RecommendationWarning[] {
        const warnings: RecommendationWarning[] = [];

        const allergies = q.allergies.filter((a) => a !== 'Tidak Ada');
        if (allergies.length > 0) {
            warnings.push({
                type: 'allergy',
                message: `Kamu memiliki riwayat alergi: ${allergies.join(', ')}. Bahan dan produk terkait sudah dikeluarkan dari rekomendasi.`,
            });
        }
        if (q.pregnant) {
            warnings.push({
                type: 'pregnancy',
                message: 'Kamu sedang hamil. Konsultasikan pemakaian skincare dengan dokter sebelum mencoba rekomendasi ini.',
            });
        }
        if (q.breastfeeding) {
            warnings.push({
                type: 'breastfeeding',
                message: 'Kamu sedang menyusui. Konsultasikan pemakaian skincare dengan dokter sebelum mencoba rekomendasi ini.',
            });
        }
        return warnings;
    }

    // Pisahkan kandidat dari ML menjadi bahan yang dipertahankan dan yang dibuang
    apply(candidates: Ingredient[], q: Questionnaire) {
        const kept: Ingredient[] = [];
        const removed: RemovedIngredient[] = [];

        for (const candidate of candidates) {
            const reason = this.removalReason(candidate, q);
            if (reason) removed.push({ name: candidate.name, reason });
            else kept.push(candidate);
        }
        return { kept, removed, warnings: this.buildWarnings(q) };
    }
}