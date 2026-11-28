import {
    Entity, PrimaryGeneratedColumn, Column, OneToMany,
    CreateDateColumn, UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { ProductIngredient } from './entity-product-ingredients.js';

@Entity('products')
export class Product {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'varchar', length: 150 })
    name: string;

    @Column({ type: 'varchar', length: 100, nullable: true })
    brand: string | null;

    // cleanser, toner, serum, moisturizer, atau sunscreen
    @Column({ type: 'varchar', length: 30 })
    category: string;

    // URL gambar produk (bukan file, supaya database tetap ringan)
    @Column({ type: 'varchar', length: 500, name: 'image_url', nullable: true })
    imageUrl: string | null;

    @OneToMany(() => ProductIngredient, (pi) => pi.product)
    productIngredients: Relation<ProductIngredient[]>;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}