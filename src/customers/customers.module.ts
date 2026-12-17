import { Module } from '@nestjs/common';
import { User } from '../auth/entity/entity-auth.js';
import { CustomersService } from './customers.service.js';
import { CustomersController } from './customers.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [CustomersService],
  controllers: [CustomersController],
  exports: [TypeOrmModule],
})
export class CustomersModule {}
