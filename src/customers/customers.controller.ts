import { Controller, Get, UseGuards, Param, Post, Body, Put, Delete, ParseUUIDPipe} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CustomersService } from './customers.service.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js'
import { CreateCustomers } from './dto/create_customers.js';
import { PermissionsGuard } from '../common/guards/permissions.guard.js';

@Controller('customers')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions('user.manage')
export class CustomersController {
    constructor(
        private readonly customersService: CustomersService
    ){}

    //ambil seluruh data pelanggan
    @Get()
    findAll() {
        return this.customersService.findAll();
    }

    //ambil data user berdasarkan id
    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.customersService.findById(id);
    }

    //buat dan simpan data user baru
    @Post()
    create(@Body() customer: CreateCustomers) {
        return this.customersService.create(customer);
    }

    //update data user
    @Put(':id')
    update(@Param('id', ParseUUIDPipe) id: string, @Body() updateCustomer: CreateCustomers) {
        return this.customersService.update(id, updateCustomer);
    }

    //delete data user
    @Delete(':id')
    remove(@Param('id', ParseUUIDPipe) id: string) {
        return this.customersService.remove(id);
    }
}
