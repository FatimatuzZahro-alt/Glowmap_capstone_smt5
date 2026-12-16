import {
    Entity, PrimaryGeneratedColumn, Column, OneToMany,
    CreateDateColumn, UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { ProductIngredient } from './entity-product-ingredients.js';
import { ManyToOne, JoinColumn, Index } from 'typeorm';
import { Brand } from '../../brands/entity/entity-brands.js';
import { Category } from '../../categories_product/entity/entity_categories.js';

@Entity('products')
export class Product {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'varchar', length: 150 })
    name: string;

    // Relasi ke brands (N:1) 
    // index: pencarian semua produk milik brand, jadi lebih cepat
    @Index()
    @Column({ type: 'uuid', name: 'brand_id' })
    brandId: string;

    // cleanser, toner, serum, moisturizer, atau sunscreen
    @Column({ type: 'varchar', length: 30, name: 'category' })
    categoryName: string;

    // URL gambar produk (bukan file, supaya database tetap ringan)
    @Column({ type: 'varchar', length: 500, name: 'image_url', nullable: true })
    imageUrl: string | null;

    @OneToMany(() => ProductIngredient, (pi) => pi.product)
    productIngredients: Relation<ProductIngredient[]>;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;

    // onDelete RESTRICT: brand yang masih punya produk tidak bisa dihapus
    @ManyToOne(() => Brand, (brand) => brand.products, { onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'brand_id' })
    brand: Relation<Brand>;

    // ===== Relasi ke categories (N:1) =====
    @Index()
    @Column({ type: 'uuid', name: 'category_id' })
    categoryId: string;

    @ManyToOne(() => Category, (category) => category.products, { onDelete: 'RESTRICT' })
    @JoinColumn({ name: 'category_id' })
    category: Relation<Category>;
}