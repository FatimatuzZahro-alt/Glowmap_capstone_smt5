//disini buat nerjemahin data kuisioner ke format model. misal 0=skin normal
// menerjemahkan jawaban kuesioner ke format API AI
import type {
    AcneType, Allergy, Complaint, Questionnaire, SkinType,
} from '../skin_check/skin-check.constants.js';


// ASUMSI: kuesioner belum menanyakan subtipe kulit
const DEFAULT_SUBTYPE: Record<SkinType, string> = {
    Normal: 'normal to dry',
    Kering: 'dry to normal',
    Berminyak: 'oily to normal',
    Kombinasi: 't-zone oily cheeks dry',
};

const CONCERN_MAP: Record<Complaint, string> = {
    Jerawat: 'acne',
    Komedo: 'whiteheads / blackheads',
    Kusam: 'dullness',
    'Flek Hitam': 'dark spots',
    'Pori Besar': 'open pores',
    Kerutan: 'wrinkles',
    Kemerahan: 'redness',
    'Mata Panda': 'dark circles',
};

const ACNE_INTERNAL_TYPE: Record<AcneType, string> = {
    Beruntusan: 'comedonal',
    Meradang: 'inflammatory',
    'Jerawat Batu': 'cystic',
    Umum: 'comedonal', // ASUMSI
};

// Alkohol dan Fragrance tidak ada di daftar alergi AI
const ALLERGY_MAP: Record<Allergy, string[]> = {
    Alkohol: [],
    Fragrance: [],
    'Vitamin C': ['Vitamin C'],
    'AHA/BHA': ['Glycolic Acid', 'Lactic Acid', 'Salicylic Acid'],
    Niacinamide: ['Niacinamide'],
    'Tidak Ada': [],
};

export function buildMlRequest(skinType: SkinType, q: Questionnaire, topK = 3) {
    // AI menerima maksimal 3 keluhan
    const concerns = q.complaints.slice(0, 3).map((complaint) => {
        const concern = CONCERN_MAP[complaint];
        let internal_type = 'general';
        if (concern === 'acne') internal_type = ACNE_INTERNAL_TYPE[q.acneType];
        if (concern === 'dark circles') internal_type = 'pigmented'; // ASUMSI
        return { concern, internal_type };
    });

    return {
        usia: q.age,
        skin_subtype: DEFAULT_SUBTYPE[skinType],
        sensitivity: q.sensitive ? 1 : 0,
        concerns,
        pregnancy: q.pregnant ? 'pregnant' : q.breastfeeding ? 'breastfeeding' : 'none',
        allergy_ingredients: q.allergies.flatMap((a) => ALLERGY_MAP[a]),
        top_k: topK,
        bahasa: 'en', // supaya nama bahan berbahasa Inggris
    };
}