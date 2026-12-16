import {
    Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Put, Query,
} from '@nestjs/common';
import { ProductsService } from './product.service.js';
import { CreateProductDto } from './dto/create-product.js';

@Controller('products')
export class ProductsController {
    constructor(private productService: ProductsService) {}

    // GET /products, ?category=serum, atau ?ingredientId=<uuid>
    @Get()
    findAll(
        @Query('search') search?: string,
        // optional: true = boleh tidak dikirim, tapi kalau dikirim harus UUID
        @Query('brandId', new ParseUUIDPipe({ optional: true })) brandId?: string,
        @Query('categoryId', new ParseUUIDPipe({ optional: true })) categoryId?: string,
    ) {
        return this.productService.findAll(search, brandId, categoryId);
    }

    @Get(':id')
    getProductById(@Param('id', ParseUUIDPipe) id: string) {
        return this.productService.findOne(id);
    }

    @Post()
    createProduct(@Body() product: CreateProductDto) {
        return this.productService.create(product);
    }

    @Put(':id')
    updateProduct(@Param('id', ParseUUIDPipe) id: string, @Body() product: CreateProductDto) {
        return this.productService.update(id, product);
    }

    @Delete(':id')
    deleteProduct(@Param('id', ParseUUIDPipe) id: string) {
        return this.productService.delete(id);
    }
}