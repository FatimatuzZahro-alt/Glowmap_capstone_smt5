import { NestFactory } from '@nestjs/core';
import { readFile } from 'node:fs/promises';
import { AppModule } from '../src/app.module.js';
import { IngredientsService } from '../src/ingredients/ingredients.service.js';
import { CategoriesService } from '../src/categories_product/categories_product.service.js';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    try {
        const ingredients = JSON.parse(await readFile('seed-data/ingredients.json', 'utf-8'));
        const categories = JSON.parse(await readFile('seed-data/categories.json', 'utf-8'));

        const totalIngredients = await app.get(IngredientsService).upsertMany(ingredients);
        const totalCategories = await app.get(CategoriesService).upsertMany(categories);

        console.log(`Seed selesai: ${totalIngredients} bahan, ${totalCategories} kategori`);
    } finally {
        await app.close();
    }
}

bootstrap();