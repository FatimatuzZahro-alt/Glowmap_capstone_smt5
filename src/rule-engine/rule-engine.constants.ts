import type { Allergy } from '../skin_check/skin-check.constants.js';

// Pilihan alergi di kuesioner dipetakan ke nama/alias bahan di tabel ingredients.
// Dicocokkan persis (huruf besar/kecil diabaikan). Samakan dengan dataset tim.
export const ALLERGY_KEYWORDS: Record<Exclude<Allergy, 'Tidak Ada'>, string[]> = {
    Alkohol: ['Alcohol', 'Alcohol Denat', 'Alcohol Denat.', 'SD Alcohol', 'Ethanol'],
    Fragrance: ['Fragrance', 'Parfum', 'Perfume'],
    'Vitamin C': [
        'Vitamin C', 'Ascorbic Acid', 'L-Ascorbic Acid',
        'Ascorbyl Glucoside', 'Sodium Ascorbyl Phosphate',
    ],
    'AHA/BHA': [
        'AHA', 'BHA', 'Salicylic Acid', 'Glycolic Acid', 'Lactic Acid', 'Mandelic Acid',
    ],
    Niacinamide: ['Niacinamide', 'Nicotinamide', 'Vitamin B3'],
};

// ISI DARI TIM ML: bahan yang dihapus/diganti untuk ibu hamil dan menyusui.
// Sengaja kosong karena aturannya harus mengikuti dataset tim, bukan karanganku.
export const PREGNANCY_RESTRICTED: string[] = [];