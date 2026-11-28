import { Entity, PrimaryColumn, ManyToOne, JoinColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { Product } from './entity-product.js';
import { Ingredient } from '../../ingredients/entity/entity-ingredients.js';

@Entity('product_ingredients')
export class ProductIngredient {
    // dua kolom ini bersama-sama menjadi primary key gabungan,
    // jadi pasangan produk dan bahan yang sama tidak bisa tersimpan dua kali
    @PrimaryColumn({ type: 'uuid', name: 'product_id' })
    productId: string;

    @PrimaryColumn({ type: 'uuid', name: 'ingredient_id' })
    ingredientId: string;

    // kalau produk dihapus, baris penghubungnya ikut terhapus
    @ManyToOne(() => Product, (product) => product.productIngredients, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'product_id' })
    product: Relation<Product>;

    // kalau bahan dihapus, baris penghubungnya ikut terhapus
    @ManyToOne(() => Ingredient, (ingredient) => ingredient.productIngredients, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'ingredient_id' })
    ingredient: Relation<Ingredient>;
}