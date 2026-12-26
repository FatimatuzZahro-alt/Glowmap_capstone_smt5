import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';

process.env.TZ = 'UTC';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,            // buang field yang tidak ada di DTO
      forbidNonWhitelisted: true, // opsional: tolak kalau ada field asing
      transform: true,            // opsional: auto-transform ke instance DTO
    }),
  );
  
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
