import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { Brand } from './entity/entity-brands.js';
import { CreateBrandDto } from './dto/create-brand.dto.js';
import { UpdateBrandDto } from './dto/update-brand.dto.js';

@Injectable()
export class BrandsService {
    constructor(
        @InjectRepository(Brand)
        private readonly brandRepo: Repository<Brand>,
    ) {}

    async create(dto: CreateBrandDto) {
        const exists = await this.brandRepo.findOne({ where: { name: dto.name } });
        if (exists) throw new ConflictException('Brand dengan nama tersebut sudah ada');
        return this.brandRepo.save(this.brandRepo.create(dto));
    }

    findAll(search?: string) {
        return this.brandRepo.find({
            where: search ? { name: ILike(`%${search}%`) } : {},
            order: { name: 'ASC' },
        });
    }

    // detail brand ikut membawa daftar produknya (menunjukkan relasi 1:N)
    async findOne(id: string) {
        const brand = await this.brandRepo.findOne({
            where: { id },
            relations: { products: true },
        });
        if (!brand) throw new NotFoundException('Brand tidak ditemukan');
        return brand;
    }

    async update(id: string, dto: UpdateBrandDto) {
        const brand = await this.brandRepo.findOne({ where: { id } });
        if (!brand) throw new NotFoundException('Brand tidak ditemukan');

        // kalau nama diganti, pastikan tidak bentrok dengan brand lain
        if (dto.name && dto.name !== brand.name) {
            const dup = await this.brandRepo.findOne({ where: { name: dto.name } });
            if (dup) throw new ConflictException('Brand dengan nama tersebut sudah ada');
        }

        Object.assign(brand, dto);
        return this.brandRepo.save(brand);
    }

    async remove(id: string) {
        try {
            const result = await this.brandRepo.delete(id);
            if (result.affected === 0) throw new NotFoundException('Brand tidak ditemukan');
        } catch (error: any) {
            // 23503 = foreign key violation: brand masih dipakai produk
            if (error?.code === '23503' || error?.driverError?.code === '23503') {
                throw new ConflictException('Brand masih dipakai oleh produk');
            }
            throw error;
        }
        return { message: 'Brand berhasil dihapus' };
    }
}
