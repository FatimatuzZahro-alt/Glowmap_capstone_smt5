import { Body, Controller, Get, Patch, Request } from '@nestjs/common';
import { ProfilesService } from './profile.service.js';
import { UpdateReminderDto } from './dto/update-reminder.js';

@Controller('profiles')
export class ProfilesController {
    constructor(private profileService: ProfilesService) {}

    // GET /profiles/me: profil milik akun yang sedang login.
    // req.user diisi oleh JwtAuthGuard dari isi token, sub = id user
    @Get('me')
    getMyProfile(@Request() req: any) {
        return this.profileService.findMine(req.user.sub);
    }

    // PATCH /profiles/me/reminder: menyalakan atau mematikan pengingat
    @Patch('me/reminder')
    updateReminder(@Request() req: any, @Body() dto: UpdateReminderDto) {
        return this.profileService.setReminder(req.user.sub, dto);
    }
}