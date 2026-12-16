import {
    Controller, Get, Post, Put, Delete, Body, Param, ParseUUIDPipe,
    UseInterceptors, UploadedFile, ParseFilePipe,
    MaxFileSizeValidator, FileTypeValidator,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { SkinCheckService } from './skin_check.service.js';
import { QuestionnaireDto } from './dto/quisioner.dto.js';
import { CurrentUserId } from '../auth/current-user-id.decorator.js';

@Controller('skin-check')
export class SkinCheckController {
    constructor(private readonly skinCheckService: SkinCheckService) {}

    // Terima foto. "photo" = nama key di form-data yang dikirim Flutter/Postman
    @Post()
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
    submitQuestionnaire(
        @CurrentUserId() userId: string,
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: QuestionnaireDto,
    ) {
        return this.skinCheckService.submitQuestionnaire(userId, id, dto);
    }

    @Get()
    findAll(@CurrentUserId() userId: string) {
        return this.skinCheckService.findAll(userId);
    }

    // harus di atas @Get(':id') supaya "result" tidak dianggap sebagai id
    @Get(':id/result')
    getResult(@CurrentUserId() userId: string, @Param('id', ParseUUIDPipe) id: string) {
        return this.skinCheckService.getResult(userId, id);
    }

    @Get(':id')
    findOne(@CurrentUserId() userId: string, @Param('id', ParseUUIDPipe) id: string) {
        return this.skinCheckService.findOne(userId, id);
    }

    @Delete(':id')
    remove(@CurrentUserId() userId: string, @Param('id', ParseUUIDPipe) id: string) {
        return this.skinCheckService.remove(userId, id);
    }
}