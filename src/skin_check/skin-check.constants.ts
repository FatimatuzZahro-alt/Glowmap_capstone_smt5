//disini apa aja yang ada di kuisioner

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