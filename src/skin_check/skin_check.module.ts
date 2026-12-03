import { Module } from '@nestjs/common';
import { SkinCheck } from './entity/entity-skin_check.js';
import { SkinCheckController } from './skin_check.controller.js';
import { SkinCheckService } from './skin_check.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Profile } from '../profile/entity/entity_profile.js';

@Module({
  imports: [TypeOrmModule.forFeature([SkinCheck, Profile])],
  controllers: [SkinCheckController],
  providers: [SkinCheckService],
  exports: [SkinCheckService]
})
export class SkinCheckModule {}
