import {
    Injectable, NotFoundException, BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
    Repository, DataSource, EntityManager, ILike, In, FindOptionsWhere,
} from 'typeorm';
import { Product } from './entity/entity-product.js';
import { ProductIngredient } from './entity/entity-product-ingredients.js';
import { Ingredient } from '../ingredients/entity/entity-ingredients.js';
import { Brand } from '../brands/entity/entity-brands.js';
import { Category } from '../categories_product/entity/entity_categories.js';
import { CreateProductDto } from './dto/create-product.js';
import { UpdateProductDto } from './dto/update-product.js';

@Injectable()
export class ProductsService {
    delete(id: string) {
        throw new Error('Method not implemented.');
    }
    constructor(
        @InjectRepository(Product)
        private readonly productRepo: Repository<Product>,
        private readonly dataSource: DataSource,
    ) {}

    // pastikan brand dan kategori yang dipilih benar-benar ada,
    // supaya pesan errornya jelas (400), bukan error database
    private async assertBrandAndCategory(
        manager: EntityManager, brandId?: string, categoryId?: string,
    ) {
        if (brandId && !(await manager.exists(Brand, { where: { id: brandId } }))) {
            throw new BadRequestException('Brand tidak ditemukan');
        }
        if (categoryId && !(await manager.exists(Category, { where: { id: categoryId } }))) {
            throw new BadRequestException('Kategori tidak ditemukan');
        }
    }

    // hilangkan duplikat, lalu pastikan semua id bahan benar-benar ada
    private async validateIngredientIds(manager: EntityManager, ids: string[]) {
        const unique = [...new Set(ids)];
        if (unique.length === 0) return unique;

        const found = await manager.count(Ingredient, { where: { id: In(unique) } });
        if (found !== unique.length) {
            throw new BadRequestException('Ada bahan yang tidak ditemukan');
        }
        return unique;
    }

    // bentuk response: ingredients berupa array bahan, bukan tabel pivot
    private toResponse(product: Product) {
        const { productIngredients, ...rest } = product;
        return {
            ...rest,
            ingredients: (productIngredients ?? []).map((pi) => pi.ingredient),
        };
    }

    async create(dto: CreateProductDto) {
        const { ingredientIds, ...fields } = dto;

        // transaksi: kalau salah satu langkah gagal, semuanya dibatalkan
        const productId = await this.dataSource.transaction(async (manager) => {
            await this.assertBrandAndCategory(manager, fields.brandId, fields.categoryId);
            const ids = await this.validateIngredientIds(manager, ingredientIds ?? []);

            const product = await manager.save(manager.create(Product, fields));

            if (ids.length > 0) {
                await manager.insert(
                    ProductIngredient,
                    ids.map((ingredientId) => ({ productId: product.id, ingredientId })),
                );
            }
            return product.id;
        });

        return this.findOne(productId);
    }

    // filter: search nama, brandId, categoryId. Daftar membawa brand dan kategori
    findAll(search?: string, brandId?: string, categoryId?: string) {
        const where: FindOptionsWhere<Product> = {};
        if (search) where.name = ILike(`%${search}%`);
        if (brandId) where.brandId = brandId;
        if (categoryId) where.categoryId = categoryId;

        return this.productRepo.find({
            where,
            relations: { brand: true, category: true },
            order: { name: 'ASC' },
        });
    }

    async findOne(id: string) {
        const product = await this.productRepo.findOne({
            where: { id },
            relations: {
                brand: true,
                category: true,
                productIngredients: { ingredient: true },
            },
        });
        if (!product) throw new NotFoundException('Produk tidak ditemukan');
        return this.toResponse(product);
    }

    async update(id: string, dto: UpdateProductDto) {
        const { ingredientIds, ...fields } = dto;

        await this.dataSource.transaction(async (manager) => {
            const product = await manager.findOne(Product, { where: { id } });
            if (!product) throw new NotFoundException('Produk tidak ditemukan');

            await this.assertBrandAndCategory(manager, fields.brandId, fields.categoryId);

            Object.assign(product, fields);
            await manager.save(product);

            // ingredientIds dikirim = ganti seluruh daftar bahan. Tidak dikirim = biarkan
            if (ingredientIds !== undefined) {
                const ids = await this.validateIngredientIds(manager, ingredientIds);
                await manager.delete(ProductIngredient, { productId: id });
                if (ids.length > 0) {
                    await manager.insert(
                        ProductIngredient,
                        ids.map((ingredientId) => ({ productId: id, ingredientId })),
                    );
                }
            }
        });

        return this.findOne(id);
    }

    async remove(id: string) {
        // baris pivot ikut terhapus lewat onDelete: 'CASCADE' di entity ProductIngredient
        const result = await this.productRepo.delete(id);
        if (result.affected === 0) {
            throw new NotFoundException('Produk tidak ditemukan');
        }
        return { message: 'Produk berhasil dihapus' };
    }
}