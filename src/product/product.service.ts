import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { Product } from './entity/entity-product.js';
import { ProductIngredient } from './entity/entity-product-ingredients.js';
import { Ingredient } from '../ingredients/entity/entity-ingredients.js';
import { CreateProductDto, PRODUCT_CATEGORIES } from './dto/create-product.js';

@Injectable()
export class ProductsService {
    constructor(
        @InjectRepository(Product)
        private readonly productRepository: Repository<Product>,
        @InjectRepository(Ingredient)
        private readonly ingredientRepository: Repository<Ingredient>,
        private readonly dataSource: DataSource,
    ) {}

    // mengubah bentuk data: productIngredients (tabel penghubung) diganti
    // daftar "ingredients" langsung, supaya response lebih mudah dibaca
    private toResponse(product: Product) {
        const { productIngredients, ...rest } = product;
        return { ...rest, ingredients: (productIngredients ?? []).map((pi) => pi.ingredient) };
    }

    // daftar produk, bisa difilter: ?category=serum atau ?ingredientId=<uuid>
    async findAll(category?: string, ingredientId?: string) {
        if (category && !PRODUCT_CATEGORIES.includes(category)) {
            throw new BadRequestException(
                'Kategori harus salah satu dari: cleanser, toner, serum, moisturizer, sunscreen',
            );
        }

        const qb = this.productRepository
            .createQueryBuilder('p')
            .leftJoinAndSelect('p.productIngredients', 'pi')
            .leftJoinAndSelect('pi.ingredient', 'i')
            .orderBy('p.name', 'ASC');

        if (category) {
            qb.andWhere('p.category = :category', { category });
        }
        if (ingredientId) {
            // subquery supaya produk yang lolos tetap menampilkan SEMUA bahannya,
            // bukan hanya bahan yang dicari
            qb.andWhere(
                'p.id IN (SELECT product_id FROM product_ingredients WHERE ingredient_id = :ingredientId)',
                { ingredientId },
            );
        }

        const products = await qb.getMany();
        return products.map((p) => this.toResponse(p));
    }

    async findOne(id: string) {
        const product = await this.productRepository.findOne({
            where: { id },
            relations: { productIngredients: { ingredient: true } },
        });
        if (!product) {
            throw new NotFoundException('Produk tidak ditemukan');
        }
        return this.toResponse(product);
    }

    // semua id bahan harus ada di tabel ingredients
    private async ensureIngredientsExist(ids: string[]): Promise<void> {
        if (ids.length === 0) return;
        const found = await this.ingredientRepository.count({ where: { id: In(ids) } });
        if (found !== ids.length) {
            throw new NotFoundException('Sebagian bahan aktif tidak ditemukan');
        }
    }

    async create(dto: CreateProductDto) {
        // Set menghapus id yang dikirim ganda
        const ids = [...new Set(dto.ingredientIds ?? [])];
        await this.ensureIngredientsExist(ids);

        // transaksi: produk dan penghubungnya tersimpan bersama, atau batal bersama
        const productId = await this.dataSource.transaction(async (manager) => {
            const { ingredientIds, ...data } = dto; // ingredientIds bukan kolom products
            const product = await manager.save(manager.create(Product, data));
            if (ids.length > 0) {
                await manager.save(
                    ids.map((id) =>
                        manager.create(ProductIngredient, { productId: product.id, ingredientId: id }),
                    ),
                );
            }
            return product.id;
        });

        return this.findOne(productId);
    }

    // ingredientIds tidak dikirim = bahan produk tidak diubah.
    // ingredientIds dikirim = daftar bahan lama diganti seluruhnya
    async update(id: string, dto: CreateProductDto) {
        const existing = await this.productRepository.findOneBy({ id });
        if (!existing) {
            throw new NotFoundException('Produk tidak ditemukan');
        }

        const ids = dto.ingredientIds ? [...new Set(dto.ingredientIds)] : undefined;
        if (ids) await this.ensureIngredientsExist(ids);

        await this.dataSource.transaction(async (manager) => {
            const { ingredientIds, ...data } = dto;
            await manager.save(manager.merge(Product, existing, data));

            if (ids) {
                await manager.delete(ProductIngredient, { productId: id });
                if (ids.length > 0) {
                    await manager.save(
                        ids.map((ingredientId) =>
                            manager.create(ProductIngredient, { productId: id, ingredientId }),
                        ),
                    );
                }
            }
        });

        return this.findOne(id);
    }

    async delete(id: string): Promise<{ message: string; deletedId: string }> {
        await this.findOne(id);
        // baris di product_ingredients ikut terhapus (onDelete CASCADE)
        await this.productRepository.delete(id);
        return { message: 'Produk berhasil dihapus', deletedId: id };
    }
}