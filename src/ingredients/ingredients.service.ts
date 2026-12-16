import {
    ConflictException, Injectable, Logger, NotFoundException, OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ingredient } from './entity/entity-ingredients.js';
import { CreateIngredientDto } from './dto/create-ingredients.js';
import { INGREDIENT_SEED } from './ingredients.seed.js';

@Injectable()
export class IngredientsService implements OnModuleInit {
    private readonly logger = new Logger(IngredientsService.name);
    ingredientRepo: any;

    constructor(
        @InjectRepository(Ingredient)
        private readonly ingredientRepository: Repository<Ingredient>,
    ) {}

    // dijalankan sekali saat aplikasi start: isi data awal kalau tabel masih kosong
    async onModuleInit(): Promise<void> {
        const count = await this.ingredientRepository.count();
        if (count > 0) return;
        await this.ingredientRepository.save(this.ingredientRepository.create(INGREDIENT_SEED));
        this.logger.log(`Seed bahan aktif: ${INGREDIENT_SEED.length} data ditambahkan`);
    }

    // alias disimpan huruf kecil dan tanpa spasi berlebih, supaya pencocokan OCR konsisten
    private clean(dto: CreateIngredientDto) {
        const { aliases, ...rest } = dto;
        if (!aliases) return rest;
        return { ...rest, aliases: aliases.map((a) => a.trim().toLowerCase()).filter(Boolean) };
    }

    // pelanggaran unique constraint (nama bahan sudah ada) dijadikan 409
    private handleError(error: any): never {
        if (error?.code === '23505' || error?.driverError?.code === '23505') {
            throw new ConflictException('Nama bahan sudah digunakan');
        }
        throw error;
    }

    // allergen: true = hanya bahan alergi, false = bukan alergi, undefined = semua
    findAll(allergen?: boolean): Promise<Ingredient[]> {
        return this.ingredientRepository.find({
            where: allergen === undefined ? {} : { isAllergen: allergen },
            order: { name: 'ASC' },
        });
    }

    async findOne(id: string): Promise<Ingredient> {
        const ingredient = await this.ingredientRepository.findOneBy({ id });
        if (!ingredient) {
            throw new NotFoundException('Bahan aktif tidak ditemukan');
        }
        return ingredient;
    }

    async create(dto: CreateIngredientDto): Promise<Ingredient> {
        try {
            const created = this.ingredientRepository.create(this.clean(dto));
            return await this.ingredientRepository.save(created);
        } catch (error) {
            this.handleError(error);
        }
    }

    // insert bahan baru, atau perbarui kalau name sudah ada (aman dijalankan berulang)
    async upsertMany(items: CreateIngredientDto[]) {
        await this.ingredientRepo.upsert(items, ['name']);
        return items.length;
    }

    async update(id: string, dto: CreateIngredientDto): Promise<Ingredient> {
        const ingredient = await this.findOne(id);
        try {
            const updated = this.ingredientRepository.merge(ingredient, this.clean(dto));
            return await this.ingredientRepository.save(updated);
        } catch (error) {
            this.handleError(error);
        }
    }

    async delete(id: string): Promise<{ message: string; deletedId: string }> {
        await this.findOne(id);
        // baris di product_ingredients ikut terhapus (onDelete CASCADE)
        await this.ingredientRepository.delete(id);
        return { message: 'Bahan aktif berhasil dihapus', deletedId: id };
    }
}