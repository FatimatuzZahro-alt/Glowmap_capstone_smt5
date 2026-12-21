import {
    Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Put, Query,
    UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';
import { ProductsService } from './product.service.js';
import { CreateProductDto } from './dto/create-product.js';

@Controller('products')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ProductsController {
    constructor(private productService: ProductsService) {}

    // GET /products, ?search=..., ?brandId=<uuid>, atau ?categoryId=<uuid>
    @Get()
    @RequirePermissions('product.view')
    findAll(
        @Query('search') search?: string,
        // optional: true = boleh tidak dikirim, tapi kalau dikirim harus UUID
        @Query('brandId', new ParseUUIDPipe({ optional: true })) brandId?: string,
        @Query('categoryId', new ParseUUIDPipe({ optional: true })) categoryId?: string,
    ) {
        return this.productService.findAll(search, brandId, categoryId);
    }

    @Get(':id')
    @RequirePermissions('product.view')
    getProductById(@Param('id', ParseUUIDPipe) id: string) {
        return this.productService.findOne(id);
    }

    @Post()
    @RequirePermissions('product.create')
    createProduct(@Body() product: CreateProductDto) {
        return this.productService.create(product);
    }

    @Put(':id')
    @RequirePermissions('product.edit')
    updateProduct(@Param('id', ParseUUIDPipe) id: string, @Body() product: CreateProductDto) {
        return this.productService.update(id, product);
    }

    @Delete(':id')
    @RequirePermissions('product.delete')
    deleteProduct(@Param('id', ParseUUIDPipe) id: string) {
        return this.productService.delete(id);
    }
}