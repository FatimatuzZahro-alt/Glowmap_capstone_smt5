import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../auth/entity/entity-auth.js'; 
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator.js';
import { IS_PUBLIC_KEY } from '../decorators/public.decorators.js';

export function parsePermissionName(name: string) {
  const [subject, action, scope] = name.split('.');
  if (!subject || !action) return null;
  return { subject, action, scope };
}

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Endpoint @Public() dilewati
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    // Tidak ada @RequirePermissions -> lolos
    const required = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!required?.length) return true;

    const { user: currentUser } = context.switchToHttp().getRequest();
    if (!currentUser?.sub) {
      throw new ForbiddenException('User tidak ditemukan');
    }

    // Ambil semua permission user lewat role-nya
    const user = await this.userRepository.findOne({
      where: { id: currentUser.sub },
      relations: { roles: { role: { permissions: { permissions: true } } } },
    });

    const granted = (user?.roles ?? [])
      .flatMap((ur) => ur.role?.permissions ?? [])
      .map((rp) => rp.permissions && parsePermissionName(rp.permissions.name))
      .filter((p): p is NonNullable<typeof p> => !!p);

    const allowed = required.every((name) => {
      const req = parsePermissionName(name);
      if (!req) return false;

      return granted.some(
        (g) =>
          (g.subject === req.subject || g.subject === 'all') &&
          (g.action === req.action || g.action === 'manage') &&
          g.scope === req.scope, // ".own" harus cocok dengan ".own"
      );
    });

    if (!allowed) {
      throw new ForbiddenException(
        'Anda tidak memiliki permission untuk melakukan aksi ini',
      );
    }
    return true;
  }
}