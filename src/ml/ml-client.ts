import type { Questionnaire, SkinType } from '../skin_check/skin-check.constants.js';

export interface PhotoAnalysis {
    skinType: SkinType;
    acneSeverity: string;
}

export interface RecommendInput {
    skinType: SkinType;
    acneSeverity: string | null;
    questionnaire: Questionnaire;
}

// Kelas abstrak = daftar kemampuan ML tanpa isi.
// Service lain hanya bergantung pada ini, jadi ML tiruan dan asli bisa ditukar
export abstract class MlClient {
    // Model citra (CNN + OpenCV): foto -> tipe kulit dan tingkat jerawat
    abstract analyzePhoto(photoUrl: string): Promise<PhotoAnalysis>;

    // Model rekomendasi: hasil foto + kuesioner -> nama Hero Ingredients
    abstract recommendIngredients(input: RecommendInput): Promise<string[]>;
}