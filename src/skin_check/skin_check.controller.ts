import {
    Controller, Get, Post, Put, Delete, Body, Param, ParseUUIDPipe,
    UseInterceptors, UploadedFile, ParseFilePipe, UseGuards,
    MaxFileSizeValidator, FileTypeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CurrentUserId } from '../auth/current-user-id.decorator.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';
import { SkinCheckService } from './skin_check.service.js';
import { QuestionnaireDto } from './dto/quisioner.dto.js';

@Controller('skin-check')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class SkinCheckController {
    constructor(private readonly skinCheckService: SkinCheckService) {}

    // Terima foto. "photo" = nama key di form-data yang dikirim Flutter/Postman
    @Post()
    @RequirePermissions('skin_check.create')
    @UseInterceptors(FileInterceptor('photo'))
    create(
        @CurrentUserId() userId: string,
        @UploadedFile(
            new ParseFilePipe({
                validators: [
                    new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), // maksimal 5 MB
                    new FileTypeValidator({ fileType: /^image\/(jpeg|png)$/ }), // JPEG/PNG saja
                ],
            }),
        )
        photo: Express.Multer.File,
    ) {
        return this.skinCheckService.create(userId, photo);
    }

    @Put(':id/questionnaire')
    @RequirePermissions('skin_check.create')
    submitQuestionnaire(
        @CurrentUserId() userId: string,
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: QuestionnaireDto,
    ) {
        return this.skinCheckService.submitQuestionnaire(userId, id, dto);
    }

    @Get()
    @RequirePermissions('skin_check.view.own')
    findAll(@CurrentUserId() userId: string) {
        return this.skinCheckService.findAll(userId);
    }

        // Khusus admin: riwayat skin-check semua user
    @Get('all')
    @RequirePermissions('skin_check.view')
    findAllUsers() {
        return this.skinCheckService.findAllUsers();
    }

    // Khusus admin: riwayat skin-check milik user tertentu
    @Get('user/:userId')
    @RequirePermissions('skin_check.view')
    findByUser(@Param('userId', ParseUUIDPipe) userId: string) {
        return this.skinCheckService.findAll(userId);
    }

    @Get(':id/result')
    @RequirePermissions('skin_check.view.own')
    getResult(@CurrentUserId() userId: string, @Param('id', ParseUUIDPipe) id: string) {
        return this.skinCheckService.getResult(userId, id);
    }

    @Get(':id')
    @RequirePermissions('skin_check.view.own')
    findOne(@CurrentUserId() userId: string, @Param('id', ParseUUIDPipe) id: string) {
        return this.skinCheckService.findOne(userId, id);
    }

    @Delete(':id')
    @RequirePermissions('skin_check.delete.own')
    remove(@CurrentUserId() userId: string, @Param('id', ParseUUIDPipe) id: string) {
        return this.skinCheckService.remove(userId, id);
    }


}