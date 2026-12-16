import { Module } from '@nestjs/common';
import { RuleEngineService } from './rule-engine.service.js';

@Module({
    providers: [RuleEngineService],
    // diexport karena skin_check dan product-check sama-sama memakainya
    exports: [RuleEngineService],
})
export class RuleEngineModule {}