import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SkinCheck } from '../skin_check/entity/entity-skin_check.js';
import { Profile } from '../profile/entity/entity_profile.js';
import { RoutinesService } from './routines.service.js';
import { RoutinesController } from './routines.controller.js';

@Module({
    imports: [TypeOrmModule.forFeature([SkinCheck, Profile])],
    controllers: [RoutinesController],
    providers: [RoutinesService],
})
export class RoutinesModule {}