import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Ingredient } from '../ingredients/entity/entity-ingredients.js';
import { SkinCheck } from '../skin_check/entity/entity-skin_check.js';
import { Profile } from '../profile/entity/entity_profile.js';
import { RuleEngineModule } from '../rule-engine/rule-engine.module.js';
import { ProductCheckService } from './product_check.service.js';
import { ProductCheckController } from './product_check.controller.js';

@Module({
    imports: [
        TypeOrmModule.forFeature([Ingredient, SkinCheck, Profile]),
        RuleEngineModule, // logika alergi yang sama dengan rekomendasi
    ],
    controllers: [ProductCheckController],
    providers: [ProductCheckService],
})
export class ProductCheckModule {}