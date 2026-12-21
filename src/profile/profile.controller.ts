import { Body, Controller, Get, Patch, Request, UseGuards } from '@nestjs/common';
import { ProfilesService } from './profile.service.js';
import { UpdateReminderDto } from './dto/update-reminder.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';

@Controller('profiles')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ProfilesController {
    constructor(private profileService: ProfilesService) {}

    // GET /profiles/me: profil milik akun yang sedang login.
    // req.user diisi oleh JwtAuthGuard dari isi token, sub = id user
    @Get('me')
    @RequirePermissions('profile.view.own')
    getMyProfile(@Request() req: any) {
        return this.profileService.findMine(req.user.sub);
    }

    // PATCH /profiles/me/reminder: menyalakan atau mematikan pengingat
    @Patch('me/reminder')
    @RequirePermissions('profile.edit.own')
    updateReminder(@Request() req: any, @Body() dto: UpdateReminderDto) {
        return this.profileService.setReminder(req.user.sub, dto);
    }
}