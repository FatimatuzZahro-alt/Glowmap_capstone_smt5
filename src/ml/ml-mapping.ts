//disini buat nerjemahin data kuisioner ke format model. misal 0=skin normal
import type {
    AcneType, Complaint, Questionnaire, SkinType,
} from '../skin_check/skin-check.constants.js';

// ASUMSI: urutan dari contoh test di notebook. Konfirmasi ke pembuat model
export const SKIN_TYPE_CODE: Record<SkinType, number> = {
    Normal: 0,
    Kering: 1,
    Berminyak: 2,
    Kombinasi: 3,
};

// ASUMSI: model butuh skin_subtype, tapi kamera dan kuesioner tidak menghasilkannya.
// Sementara dipakai nilai default per tipe kulit (dari contoh di notebook)
export const DEFAULT_SUBTYPE: Record<SkinType, string> = {
    Normal: 'normal to dry',
    Kering: 'dry to normal',
    Berminyak: 'extreme oily',
    Kombinasi: 't-zone oily cheeks dry',
};

// Keluhan kuesioner -> concern di dataset. Kemerahan dan Mata Panda belum ada di model
const CONCERN_MAP: Partial<Record<Complaint, { concern: string; internalType?: string }>> = {
    Jerawat: { concern: 'acne' },
    Komedo: { concern: 'acne', internalType: 'comedonal' },
    Kusam: { concern: 'dullness' },
    'Flek Hitam': { concern: 'dark spots' },
    'Pori Besar': { concern: 'open pores' },
    Kerutan: { concern: 'wrinkles' },
};

// ASUMSI: hanya "comedonal" dan "general" yang terlihat di notebook, sisanya tebakan
const ACNE_INTERNAL_TYPE: Record<AcneType, string> = {
    Beruntusan: 'comedonal',
    Meradang: 'inflammatory',
    'Jerawat Batu': 'cystic',
    Umum: 'general',
};

export function buildMlRequest(skinType: SkinType, q: Questionnaire, topK = 8) {
    // model hanya menerima satu concern per prediksi, jadi satu "case" per keluhan
    const cases = new Map<string, { concern: string; internal_type: string }>();
    for (const complaint of q.complaints) {
        const mapped = CONCERN_MAP[complaint];
        if (!mapped) continue;
        const internal =
            mapped.internalType ??
            (mapped.concern === 'acne' ? ACNE_INTERNAL_TYPE[q.acneType] : 'general');
        cases.set(`${mapped.concern}|${internal}`, {
            concern: mapped.concern,
            internal_type: internal,
        });
    }

    return {
        age_group: q.ageRange,
        skin_type: SKIN_TYPE_CODE[skinType],
        skin_subtype: DEFAULT_SUBTYPE[skinType],
        sensitivity: q.sensitive ? 1 : 0, // ASUMSI: 1 = sensitif
        cases: [...cases.values()],
        top_k: topK,
    };
}