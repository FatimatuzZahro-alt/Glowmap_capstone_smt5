import { NestFactory } from '@nestjs/core';
import { readFile } from 'node:fs/promises';
import { AppModule } from '../app.module.js';
import { IngredientsService } from '../ingredients/ingredients.service.js';

async function bootstrap() {
    // Nest tanpa HTTP server: cukup untuk script yang dijalankan sekali
    const app = await NestFactory.createApplicationContext(AppModule);
    try {
        // path dihitung dari folder tempat perintah dijalankan (root project)
        const raw = await readFile('seed-data/ingredients.json', 'utf-8');
        const items = JSON.parse(raw);

        const total = await app.get(IngredientsService).upsertMany(items);
        console.log(`Seed selesai: ${total} bahan diproses`);
    } finally {
        await app.close();
    }
}

bootstrap();