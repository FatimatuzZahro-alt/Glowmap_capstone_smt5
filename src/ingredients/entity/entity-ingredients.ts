import {
    Entity, PrimaryGeneratedColumn, Column, OneToMany,
    CreateDateColumn, UpdateDateColumn,
} from 'typeorm';
// Relation<> mencegah error "Cannot access before initialization" pada relasi dua arah
import type { Relation } from 'typeorm';
import { ProductIngredient } from '../../product/entity/entity-product-ingredients.js';

@Entity('ingredients')
export class Ingredient {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    // nama bahan, unik. Untuk alergi, namanya harus sama dengan pilihan di kuesioner
    @Column({ type: 'varchar', length: 100, unique: true })
    name: string;

    // manfaat bahan yang ditampilkan ke pengguna
    @Column({ type: 'text', nullable: true })
    benefit: string | null;

    // true = termasuk bahan yang bisa dipilih sebagai riwayat alergi
    @Column({ type: 'boolean', name: 'is_allergen', default: false })
    isAllergen: boolean;

    // nama lain bahan ini di label kemasan, dipakai untuk pencocokan teks OCR.
    // Contoh: Fragrance juga tertulis "parfum". Disimpan sebagai array teks PostgreSQL
    @Column('text', { array: true, default: () => "'{}'" })
    aliases: string[];

    // sisi sebaliknya dari relasi N:N lewat tabel penghubung
    @OneToMany(() => ProductIngredient, (pi) => pi.ingredient)
    productIngredients: Relation<ProductIngredient[]>;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}