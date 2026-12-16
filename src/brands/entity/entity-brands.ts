import {
    Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Product } from '../../product/entity/entity-product.js';

@Entity('brands')
export class Brand {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    // unique: nama brand tidak boleh kembar
    @Column({ type: 'varchar', length: 100, unique: true })
    name: string;

    // sisi "satu" dari relasi 1:N. Kolom foreign key-nya ada di tabel products
    @OneToMany(() => Product, (product) => product.brand)
    products: Relation<Product[]>;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;
}