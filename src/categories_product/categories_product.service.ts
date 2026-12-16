import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { Category } from './entity/entity_categories.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';

@Injectable()
export class CategoriesService {
    constructor(
        @InjectRepository(Category)
        private readonly categoryRepo: Repository<Category>,
    ) {}

    // nama dan slug sama-sama harus unik
    private async assertUnique(name?: string, slug?: string, exceptId?: string) {
        const conditions = [
            ...(name ? [{ name }] : []),
            ...(slug ? [{ slug }] : []),
        ];
        if (conditions.length === 0) return;

        const dup = await this.categoryRepo.findOne({ where: conditions });
        if (dup && dup.id !== exceptId) {
            throw new ConflictException('Nama atau slug kategori sudah dipakai');
        }
    }

    async create(dto: CreateCategoryDto) {
        await this.assertUnique(dto.name, dto.slug);
        return this.categoryRepo.save(this.categoryRepo.create(dto));
    }

    findAll(search?: string) {
        return this.categoryRepo.find({
            where: search ? { name: ILike(`%${search}%`) } : {},
            order: { name: 'ASC' },
        });
    }

    // detail kategori ikut membawa produk-produk di dalamnya
    async findOne(id: string) {
        const category = await this.categoryRepo.findOne({
            where: { id },
            relations: { products: true },
        });
        if (!category) throw new NotFoundException('Kategori tidak ditemukan');
        return category;
    }

    async update(id: string, dto: UpdateCategoryDto) {
        const category = await this.categoryRepo.findOne({ where: { id } });
        if (!category) throw new NotFoundException('Kategori tidak ditemukan');

        await this.assertUnique(dto.name, dto.slug, id);
        Object.assign(category, dto);
        return this.categoryRepo.save(category);
    }

    async remove(id: string) {
        try {
            const result = await this.categoryRepo.delete(id);
            if (result.affected === 0) throw new NotFoundException('Kategori tidak ditemukan');
        } catch (error: any) {
            if (error?.code === '23503' || error?.driverError?.code === '23503') {
                throw new ConflictException('Kategori masih dipakai oleh produk');
            }
            throw error;
        }
        return { message: 'Kategori berhasil dihapus' };
    }

    // dipakai script seed: insert baru, atau perbarui kalau slug sudah ada
    async upsertMany(items: CreateCategoryDto[]) {
        await this.categoryRepo.upsert(items, ['slug']);
        return items.length;
    }
}