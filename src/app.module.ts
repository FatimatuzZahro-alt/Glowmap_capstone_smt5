import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { ProfilesModule } from './profile/profile.module.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { IngredientsModule } from './ingredients/ingredients.module.js';
import { ProductsModule } from './product/product.module.js';
import { SkinCheckModule } from './skin_check/skin_check.module.js';

@Module({
  imports: [
     ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5434,
      username: 'postgres',
      password: '1234567',
      database: 'glowmap',
      autoLoadEntities: true,
      synchronize: true,
    }),
    AuthModule,
    ProfilesModule,
    IngredientsModule,
    ProductsModule,
    SkinCheckModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
