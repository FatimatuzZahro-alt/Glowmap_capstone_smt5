import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import Joi from 'joi';
import { createRequire } from 'node:module';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { ProfilesModule } from './profile/profile.module.js';
import { IngredientsModule } from './ingredients/ingredients.module.js';
import { ProductsModule } from './product/product.module.js';
import { SkinCheckModule } from './skin_check/skin_check.module.js';
import { StorageModule } from './storage/storage.module.js';
import { MlModule } from './ml/ml.module.js';
import { RuleEngineModule } from './rule-engine/rule-engine.module.js';
import { RoutinesModule } from './routines/routines.module.js';
import { ProductCheckModule } from './product_check/product_check.module.js';
import { BrandsModule } from './brands/brands.module.js';
import { CategoriesProductModule } from './categories_product/categories_product.module.js';
import { CustomersModule } from './customers/customers.module.js';
import { RoleModule } from './role/role.module.js';
import { PermissionsModule } from './permissions/permissions.module.js';
import { CommonModule } from './common/common.module.js';

const require = createRequire(import.meta.url);
const pg = require('pg');
console.log('pg.Pool type:', typeof pg.Pool, '| keys:', Object.keys(pg).slice(0, 8));

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      // aplikasi gagal start dengan pesan jelas kalau .env belum lengkap
      validationSchema: Joi.object({
        PORT: Joi.number().default(3000),
        DB_HOST: Joi.string().required(),
        DB_PORT: Joi.number().default(5432),
        DB_USERNAME: Joi.string().required(),
        DB_PASSWORD: Joi.string().required(),
        DB_DATABASE: Joi.string().required(),
        JWT_SECRET: Joi.string().required(),
        JWT_EXPIRES_IN: Joi.string().default('15m'),
        SUPABASE_URL: Joi.string().required(),
        SUPABASE_SECRET_KEY: Joi.string().required(),
        SUPABASE_BUCKET: Joi.string().required(),
      }),
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        driver: pg,
        host: config.get<string>('DB_HOST'),
        port: 6543,
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_DATABASE'),
        autoLoadEntities: true,
        // tetap true selama tahap pengembangan, supaya tabel dibuat otomatis
        synchronize: true,
      }),
    }),
    AuthModule,
    ProfilesModule,
    IngredientsModule,
    ProductsModule,
    SkinCheckModule,
    StorageModule,
    MlModule,
    RuleEngineModule,
    RoutinesModule,
    ProductCheckModule,
    BrandsModule,
    CategoriesProductModule,
    CustomersModule,
    RoleModule,
    PermissionsModule,
    CommonModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}