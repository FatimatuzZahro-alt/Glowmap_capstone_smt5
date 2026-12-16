//Mendefinisikan bentuk data rekomendasi yang disimpan di kolom jsonb

export const AGE_RANGES = ['14-18', '19-24', '25-36', '37-45', '45+'] as const;

export const COMPLAINTS = [
    'Jerawat', 'Kusam', 'Flek Hitam', 'Pori Besar',
    'Kemerahan', 'Mata Panda', 'Komedo', 'Kerutan',
] as const;

export const ACNE_TYPES = ['Beruntusan', 'Meradang', 'Jerawat Batu', 'Umum'] as const;

export const ALLERGIES = ['Alkohol', 'Fragrance', 'Vitamin C', 'AHA/BHA', 'Niacinamide', 'Tidak Ada',] as const;

export const SKIN_TYPES = ['Kering', 'Berminyak', 'Normal', 'Kombinasi'] as const;

export const PROCESS_STATUSES = ['processing', 'done', 'failed'] as const;

export type AgeRange = (typeof AGE_RANGES)[number];
export type Complaint = (typeof COMPLAINTS)[number];
export type AcneType = (typeof ACNE_TYPES)[number];
export type Allergy = (typeof ALLERGIES)[number];
export type SkinType = (typeof SKIN_TYPES)[number];
export type processStatus = (typeof PROCESS_STATUSES)[number];

//bentuk jawaban kuisioneer yg disimpan di kolom jsonb
export interface Questionnaire {
    ageRange: AgeRange;
    sensitive: boolean;
    complaints: Complaint[];
    acneType: AcneType;
    pregnant: boolean;
    breastfeeding: boolean;
    allergies: Allergy[];   
}

// alasan sebuah bahan dibuang oleh Rule Engine
export type RemovedReason = 'allergy' | 'pregnancy' | 'breastfeeding';

export interface RemovedIngredient {
    name: string;
    reason: RemovedReason;
}

export interface RecommendationWarning {
    type: 'allergy' | 'pregnancy' | 'breastfeeding';
    message: string;
}

// bentuk isi kolom jsonb "recommendation" di tabel skin_checks
export interface Recommendation {
    heroIngredients: { id: string; name: string; benefit: string | null }[];
    removedIngredients: RemovedIngredient[];
    warnings: RecommendationWarning[];
    products: {
        id: string; name: string; brand: string;
        imageUrl: string | null; category: string;
    }[];
}