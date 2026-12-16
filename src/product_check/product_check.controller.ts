import { Body, Controller, Post } from '@nestjs/common';
import { ProductCheckService } from './product_check.service.js';
import { CheckProductDto } from './dto/check-product.dto.js';
import { CurrentUserId } from '../auth/current-user-id.decorator.js';

@Controller('product-check')
export class ProductCheckController {
    constructor(private readonly productCheckService: ProductCheckService) {}

    @Post()
    check(@CurrentUserId() userId: string, @Body() dto: CheckProductDto) {
        return this.productCheckService.check(userId, dto);
    }
}