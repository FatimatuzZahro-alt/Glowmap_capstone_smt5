//Ini contoh supaya langsung bisa dites. Ganti isinya dengan dataset tim ML
//Lima bahan pertama sama dengan pilihan alergi di kuesioner dokumen. Manfaat ditulis netral tanpa klaim medis, sesuai batasan di dokumen.

export const INGREDIENT_SEED = [
    {
        name: 'Niacinamide', isAllergen: true,
        benefit: 'Membantu menjaga tampilan pori dan keseimbangan minyak pada kulit.',
        aliases: ['niacinamide', 'nicotinamide'],
    },
    {
        name: 'Vitamin C', isAllergen: true,
        benefit: 'Membantu mencerahkan tampilan kulit yang kusam.',
        aliases: ['ascorbic acid', 'l-ascorbic acid', 'ascorbyl glucoside', 'sodium ascorbyl phosphate'],
    },
    {
        name: 'AHA/BHA', isAllergen: true,
        benefit: 'Membantu eksfoliasi untuk tampilan kulit yang lebih halus.',
        aliases: ['aha', 'bha', 'glycolic acid', 'lactic acid', 'mandelic acid', 'salicylic acid'],
    },
    {
        name: 'Alkohol', isAllergen: true,
        benefit: null,
        aliases: ['alcohol', 'alcohol denat', 'sd alcohol', 'ethanol', 'isopropyl alcohol'],
    },
    {
        name: 'Fragrance', isAllergen: true,
        benefit: null,
        aliases: ['fragrance', 'parfum', 'perfume'],
    },
    {
        name: 'Retinol', isAllergen: false,
        benefit: 'Membantu menyamarkan tampilan garis halus.',
        aliases: ['retinol', 'retinal', 'retinyl palmitate'],
    },
    {
        name: 'Hyaluronic Acid', isAllergen: false,
        benefit: 'Membantu menjaga kelembapan kulit.',
        aliases: ['hyaluronic acid', 'sodium hyaluronate'],
    },
    {
        name: 'Centella Asiatica', isAllergen: false,
        benefit: 'Membantu menenangkan tampilan kulit yang kemerahan.',
        aliases: ['centella asiatica', 'cica', 'madecassoside', 'asiaticoside'],
    },
];