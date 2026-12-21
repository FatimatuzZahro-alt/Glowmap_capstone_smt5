import {
    Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query,
} from '@nestjs/common';
import { BrandsService } from './brands.service.js';
import { CreateBrandDto } from './dto/create-brand.dto.js';
import { UpdateBrandDto } from './dto/update-brand.dto.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';

@Controller('brands')
export class BrandsController {
    constructor(private readonly brandsService: BrandsService) {}

    @Post()
    @RequirePermissions('brand.create')
    create(@Body() dto: CreateBrandDto) {
        return this.brandsService.create(dto);
    }

    @Get()
    @RequirePermissions('brand.view')
    findAll(@Query('search') search?: string) {
        return this.brandsService.findAll(search);
    }

    @Get(':id')
    @RequirePermissions('brand.view')
    findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.brandsService.findOne(id);
    }

    @Patch(':id')
    @RequirePermissions('brand.edit')
    update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateBrandDto) {
        return this.brandsService.update(id, dto);
    }

    @Delete(':id')
    @RequirePermissions('brand.delete')
    remove(@Param('id', ParseUUIDPipe) id: string) {
        return this.brandsService.remove(id);
    }
}