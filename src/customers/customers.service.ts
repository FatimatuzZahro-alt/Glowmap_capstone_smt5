import { Injectable, NotFoundException } from '@nestjs/common';
import { User } from '../auth/entity/entity-auth.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCustomers } from './dto/create_customers.js';

@Injectable()
export class CustomersService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) {}

    //Mengambil semua data pelanggan,
    //diurutkan dari yang paling baru dibuat 
    async findAll(): Promise<User[]> {
        return await this.userRepository.find({
            select: { id: true, name: true, email: true, createdAt: true},
            order: { createdAt: 'DESC'}
        });
    }

    //cari user berdasarkan id
    async findById(id: string): Promise<User> {
        const user = await this.userRepository.findOne({
            where: { id }
        });

        //validasi juika data tdk ditemukan
        if (!user) {
            throw new NotFoundException(`user ${id} tidak ditemukan`);
        }
        return user;
    }

    //buat user baru
    async create(user: CreateCustomers): Promise<User> {
        const newUser = this.userRepository.create(user);
        return await this.userRepository.save(newUser); // `save()` mengeksekusi query INSERT ke database
    }

    //update data user berdasarkan ID
    async update(id: string, updateUser: CreateCustomers): Promise<User> {
        const user = await this.findById(id);

        const updatedUser = this.userRepository.merge(
            user,
            updateUser
        );

        return await this.userRepository.save(updateUser);
    }

    //hapus data user tapi soft delete
    async remove(id: string): Promise<{ message: string; deletedId: string }> {
        await this.findById(id);
        //tandai data sebagai terhapus menggunakan kolom @DeleteDtaeColumn
        await this.userRepository.softDelete(id);
        return {
            message: `User ${id} berhasil di hapus`,
            deletedId: id
        };
    }
}
