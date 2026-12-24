import {
    BadRequestException, ConflictException, ForbiddenException, HttpException, HttpStatus,
    Injectable, UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { DataSource, Repository } from 'typeorm';
import bcrypt from 'bcryptjs';
import { User } from './entity/entity-auth.js';
import { Profile } from '../profile/entity/entity_profile.js';
import { RegisterAuthDto } from './dto/register-dto.js';
import { LoginAuthDto } from './dto/login-dto.js';
import { Role, UserRole } from '../role/entity/role-entity.js';

const MAX_LOGIN_ATTEMPTS = 5; //kalo gagal login 5 kali bakal keblokir
const LOCK_MINUTES = 15; //lama keblokir 15 menit

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
        private readonly jwtService: JwtService,
        private readonly dataSource: DataSource,
    ) {}

    async register(dto: RegisterAuthDto) {
        //class-validator tidak punya aturan "sama dengan field lsin", jadi di cek disni
        if (dto.password !== dto.passwordConfirmation) {
            throw new BadRequestException('Konfirmasi password tidak sama')
        }

        //password tidak pernah disimpan asli, hanya hash-nya
        const hashed = await bcrypt.hash(dto.password, 10);

        try {
            // transaksi: akun dan profil berhasil bersama, atau dibatalkan bersama
            return await this.dataSource.transaction(async (manager) => {
                const user = await manager.save(
                    manager.create(User, { name: dto.name, email: dto.email, password: hashed }),
                );
                // profil langsung dibuat dan ditautkan ke akun lewat user_id
                await manager.save(manager.create(Profile, { userId: user.id }));

                const role = await manager.findOneByOrFail(Role, { name: 'customer' });
                await manager.save(manager.create(UserRole, { userId: user.id, roleId: role.id }));
                
                // password tidak ikut dikembalikan
                return { id: user.id, name: user.name, email: user.email };
                
            });
        } catch (error: any) {
            // 23505 = pelanggaran unique constraint (email sudah ada)
            if (error?.code === '23505' || error?.driverError?.code === '23505') {
                throw new ConflictException('Email sudah terdaftar, gunakan email lain');
            }
            throw error;
        }
    }

    async login(dto: LoginAuthDto) {
        //kolom yang dibaca harus disebut, karena password berstatus select: false
        const user =await this.userRepository.findOne({
            where: { email: dto.email },
            select: {
                id: true, name: true, email:true, password: true,
                failedAttempts: true, lockedUntil: true,
            },
        });

        // 1. akun sedang dikunci? Tolak walau password benar
        if (user?.lockedUntil && user.lockedUntil > new Date()) {
            const minutes = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000);
            throw new HttpException(
                `Terlalu banyak percobaan login. Coba lagi dalam ${minutes} menit`,
                HttpStatus.TOO_MANY_REQUESTS, // 429
            );
        }

        // 2. cek password. Pesan sengaja sama untuk email salah dan password salah
        const valid = user && (await bcrypt.compare(dto.password, user.password));
        if (!user || !valid) {
            if (user) {
                const attempts = user.failedAttempts + 1;
                if (attempts >= MAX_LOGIN_ATTEMPTS) {
                    // batas tercapai: kunci akun dan reset penghitung
                    await this.userRepository.update(user.id, {
                        failedAttempts: 0,
                        lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60000),
                    });
                    throw new HttpException(
                        `Terlalu banyak percobaan login. Coba lagi dalam ${LOCK_MINUTES} menit`,
                        HttpStatus.TOO_MANY_REQUESTS,
                    );
                }
                await this.userRepository.update(user.id, { failedAttempts: attempts });
            }
            throw new UnauthorizedException('Email atau password salah');
        }

        // 3. berhasil: reset penghitung gagal
        if (user.failedAttempts > 0 || user.lockedUntil) {
            await this.userRepository.update(user.id, { failedAttempts: 0, lockedUntil: null });
        }

        // isi token: sub = id user, plus email
        const payload = { sub: user.id, email: user.email };
        return {
            accessToken: await this.jwtService.signAsync(payload),
            user: { id: user.id, name: user.name, email: user.email },
        };
    }

    async loginAdmin(dto: LoginAuthDto) {
    // cek email, password, dan penguncian akun pakai login() yang sudah ada
    const result = await this.login(dto);

    const isAdmin = await this.dataSource.getRepository(UserRole).exists({
        where: { userId: result.user.id, role: { name: 'admin', isActive: true } },
    });
    if (!isAdmin) {
        throw new ForbiddenException('Akun ini tidak punya akses admin');
    }

    return result;
}
}
