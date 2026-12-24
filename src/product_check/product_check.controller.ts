import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ProductCheckService } from './product_check.service.js';
import { CheckProductDto } from './dto/check-product.dto.js';
import { CurrentUserId } from '../auth/current-user-id.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';

@Controller('product-check')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ProductCheckController {
    constructor(private readonly productCheckService: ProductCheckService) {}

    @Post()
    @RequirePermissions('product_check.create')
    check(@CurrentUserId() userId: string, @Body() dto: CheckProductDto) {
        return this.productCheckService.check(userId, dto);
    }
}