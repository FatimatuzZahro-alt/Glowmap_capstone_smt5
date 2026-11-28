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
    getAllProducts(
        @Query('category') category?: string,
        @Query('ingredientId', new ParseUUIDPipe({ optional: true })) ingredientId?: string,
    ) {
        return this.productService.findAll(category, ingredientId);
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