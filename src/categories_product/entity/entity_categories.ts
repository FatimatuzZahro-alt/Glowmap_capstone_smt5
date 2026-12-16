import {
    Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Product } from '../../product/entity/entity-product.js';

@Entity('categories')
export class Category {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    // nama yang ditampilkan, misalnya "Sabun Cuci Muka"
    @Column({ type: 'varchar', length: 100, unique: true })
    name: string;

    // kode tetap untuk dipakai program, misalnya "cleanser".
    // Sama dengan kunci kategori di template Rutinitas (routines.constants.ts)
    @Column({ type: 'varchar', length: 50, unique: true })
    slug: string;

    // satu kategori dipakai banyak produk
    @OneToMany(() => Product, (product) => product.category)
    products: Relation<Product[]>;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;
}