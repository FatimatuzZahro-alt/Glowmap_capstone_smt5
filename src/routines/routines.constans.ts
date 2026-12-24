export const PERIODS = ['morning', 'night'] as const;
export type Period = (typeof PERIODS)[number];

// Nilai ini mengikuti hasil klasifikasi AI di konsep: Kering/Berminyak/Normal/Kombinasi
export const SKIN_TYPES = ['normal', 'kering', 'berminyak', 'kombinasi'] as const;
export type SkinType = (typeof SKIN_TYPES)[number];
export const DEFAULT_SKIN_TYPE: SkinType = 'normal';

export interface RoutineStep {
    order: number;
    category: string; // kunci kategori produk
    title: string; // teks yang ditampilkan di layar
}

type StepTemplate = Omit<RoutineStep, 'order'>;
type PeriodTemplate = Record<Period, StepTemplate[]>;

export const ROUTINE_TEMPLATE: Record<SkinType, PeriodTemplate> = {
    normal: {
        morning: [
            { category: 'cleanser', title: 'Sabun Cuci Muka' },
            { category: 'toner', title: 'Toner' },
            { category: 'serum', title: 'Serum' },
            { category: 'moisturizer', title: 'Pelembap' },
            { category: 'sunscreen', title: 'Sunscreen' },
        ],
        night: [
            { category: 'cleanser', title: 'Sabun Cuci Muka' },
            { category: 'toner', title: 'Toner' },
            { category: 'serum', title: 'Serum' },
            { category: 'moisturizer', title: 'Pelembap' },
        ],
    },
    berminyak: {
        morning: [
            { category: 'cleanser', title: 'Sabun Cuci Muka Gel' },
            { category: 'toner', title: 'Toner' },
            { category: 'serum', title: 'Serum' },
            { category: 'moisturizer', title: 'Pelembap Ringan (Gel)' },
            { category: 'sunscreen', title: 'Sunscreen' },
        ],
        night: [
            { category: 'cleanser', title: 'Sabun Cuci Muka Gel' },
            { category: 'toner', title: 'Toner' },
            { category: 'serum', title: 'Serum' },
            { category: 'moisturizer', title: 'Pelembap Ringan (Gel)' },
        ],
    },
    kering: {
        morning: [
            { category: 'cleanser', title: 'Sabun Cuci Muka Lembut' },
            { category: 'toner', title: 'Toner Pelembap' },
            { category: 'serum', title: 'Serum' },
            { category: 'moisturizer', title: 'Pelembap Krim' },
            { category: 'sunscreen', title: 'Sunscreen' },
        ],
        night: [
            { category: 'cleanser', title: 'Sabun Cuci Muka Lembut' },
            { category: 'toner', title: 'Toner Pelembap' },
            { category: 'serum', title: 'Serum' },
            { category: 'moisturizer', title: 'Pelembap Krim' },
        ],
    },
    kombinasi: {
        morning: [
            { category: 'cleanser', title: 'Sabun Cuci Muka Lembut' },
            { category: 'toner', title: 'Toner' },
            { category: 'serum', title: 'Serum' },
            { category: 'moisturizer', title: 'Pelembap Ringan' },
            { category: 'sunscreen', title: 'Sunscreen' },
        ],
        night: [
            { category: 'cleanser', title: 'Sabun Cuci Muka Lembut' },
            { category: 'toner', title: 'Toner' },
            { category: 'serum', title: 'Serum' },
            { category: 'moisturizer', title: 'Pelembap Ringan' },
        ],
    },
};

// Mengubah teks dari database ("Berminyak", "berminyak ") menjadi kunci template.
// Nilai yang tidak dikenal jatuh ke template default, jadi tidak error.
export function resolveSkinType(value?: string | null): SkinType {
    const key = value?.trim().toLowerCase();
    return (SKIN_TYPES as readonly string[]).includes(key ?? '')
        ? (key as SkinType)
        : DEFAULT_SKIN_TYPE;
}