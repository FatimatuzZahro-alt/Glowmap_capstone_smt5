import {
    CanActivate, ExecutionContext, Injectable, UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { IS_PUBLIC_KEY } from './public-decorator.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(
        private readonly jwtService: JwtService,
        private readonly reflector: Reflector,  
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        //endpont yang di tandai @Public() tidak perlu token, jadi langsung return true
        const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (isPublic) return true;

        //ambil token dari header Authorization
        const request = context.switchToHttp().getRequest();
        const [type, token] = request.headers.authorization?.split(' ') ?? [];
        if (type !== 'Bearer' || !token) {
            throw new UnauthorizedException('Token tidak ditemukan, silahkan login terlebih dahulu');
        }

        try {
            //cek tanda tangan token, kalo valid maka payload user di simpan ke request.user
            request.user = await this.jwtService.verifyAsync(token);
        } catch {
            throw new UnauthorizedException('Token tidak valid atau sudah kadaluarsa, silahkan login kembali');
        }
        return true;
    }
}        