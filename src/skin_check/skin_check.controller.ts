import { Controller, Post, Put, Req, Body, Param, ParseUUIDPipe, Get, Delete } from '@nestjs/common';
import { CreateSkinCheckDto } from './dto/create-skin-check.dto.js';
import { SkinCheckService } from './skin_check.service.js';
import { QuestionnaireDto } from './dto/quisioner.dto.js';

@Controller('skin-check')
export class SkinCheckController {
    constructor(private readonly skinCheckService: SkinCheckService) {}

        @Post()
        create(@Req() req: any, @Body() dto: CreateSkinCheckDto) {
            return this.skinCheckService.create(req.user.sub, dto);
    }

    @Put(':id/questionnaire')
    submitQuestionnaire(
        @Req() req: any,
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: QuestionnaireDto,
    ) {
        return this.skinCheckService.submitQuestionnaire(req.user.sub, id, dto);
    }

    @Get()
    findAll(@Req() req: any) {
        return this.skinCheckService.findAll(req.user.sub);
    }

    @Get(':id')
    findOne(@Req() req: any, @Param('id', ParseUUIDPipe) id: string) {
        return this.skinCheckService.findOne(req.user.sub, id);
    }

    @Delete(':id')
    remove(@Req() req: any, @Param('id', ParseUUIDPipe) id: string) {
        return this.skinCheckService.remove(req.user.sub, id);
    }
}
