import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from './entity/entity_categories.js';
import { CategoriesService } from './categories_product.service.js';
import { CategoriesController } from './categories_product.controller.js';

@Module({
    imports: [TypeOrmModule.forFeature([Category])],
    controllers: [CategoriesController],
    providers: [CategoriesService],
    // diexport supaya script seed bisa memakainya
    exports: [CategoriesService],
})
export class CategoriesProductModule {}