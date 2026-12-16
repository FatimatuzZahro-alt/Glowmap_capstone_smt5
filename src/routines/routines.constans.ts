export const PERIODS = ['morning', 'night'] as const;
export type Period = (typeof PERIODS)[number];

export interface RoutineStep {
    order: number;
    category: string; // kunci kategori produk
    title: string; // teks yang ditampilkan di layar
}

// Urutan kategori. Pagi dari contoh dokumen; Malam = Pagi tanpa Sunscreen (asumsiku).
// Kalau tim punya aturan lain (misalnya berbeda per tipe kulit), ubah di sini.
export const ROUTINE_TEMPLATE: Record<Period, Omit<RoutineStep, 'order'>[]> = {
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
};