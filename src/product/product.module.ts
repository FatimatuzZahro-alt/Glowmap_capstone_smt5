import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from './entity/entity-product.js';
import { ProductIngredient } from './entity/entity-product-ingredients.js';
import { Ingredient } from '../ingredients/entity/entity-ingredients.js';
import { ProductsController } from './product.controller.js';
import { ProductsService } from './product.service.js';

@Module({
  // Ingredient ikut didaftarkan karena service memakai repository bahan.
  // Kalau lupa: "Nest can't resolve dependencies of the ProductsService"
  imports: [TypeOrmModule.forFeature([Product, ProductIngredient, Ingredient])],
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}