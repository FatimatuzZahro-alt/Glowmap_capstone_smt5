import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SkinCheck } from './entity/entity-skin_check.js';
import { Profile } from '../profile/entity/entity_profile.js';
import { Ingredient } from '../ingredients/entity/entity-ingredients.js';
import { Product } from '../product/entity/entity-product.js';
import { ProductIngredient } from '../product/entity/entity-product-ingredients.js';
import { StorageModule } from '../storage/storage.module.js';
import { MlModule } from '../ml/ml.module.js';
import { RuleEngineModule } from '../rule-engine/rule-engine.module.js';
import { SkinCheckService } from './skin_check.service.js';
import { SkinCheckController } from './skin_check.controller.js';

@Module({
    imports: [
        // tabel yang diakses langsung lewat repository di service
        TypeOrmModule.forFeature([SkinCheck, Profile, Ingredient, Product, ProductIngredient]),
        StorageModule, // simpan foto
        MlModule, // analisis dan rekomendasi
        RuleEngineModule, // penyaring bahan berbahaya
    ],
    controllers: [SkinCheckController],
    providers: [SkinCheckService],
    exports: [SkinCheckService],
})
export class SkinCheckModule {}