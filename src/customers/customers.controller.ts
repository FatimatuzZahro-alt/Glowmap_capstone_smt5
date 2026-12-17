import { Controller, Get, UseGuards, Param, Post, Body, Put, Delete} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CustomersService } from './customers.service.js';
// import { RequirePermissions } from '../common/decorators/permissions.decorator.js'
import { CreateCustomers } from './dto/create_customers.js';
import { CreateCustomProviderParams } from '@supabase/supabase-js';

@Controller('customers')
@UseGuards(JwtAuthGuard)
export class CustomersController {
    constructor(
        private readonly customersService: CustomersService
    ){}

    //ambil seluruh data pelanggan
    @Get()
    // @RequirePermissions('user.view')
    findAll() {
        return this.customersService.findAll();
    }

    //ambil data user berdasarkan id
    @Get(':id')
    // @RequirePermissions('user.view')
    findOne(@Param('id') id: string) {
        return this.customersService.findById(id);
    }

    //buat dan simpan data user baru
    @Post()
    // @RequirePermissions('user.create')
    create(@Body() customer: CreateCustomers) {
        return this.customersService.create(customer);
    }

    //update data user
    @Put()
    // @RequirePermissions('user.edit')
    update(@Param('id') id: string, @Body() updateCustomer: CreateCustomers) {
        return this.customersService.update(id, updateCustomer);
    }

    //delete data user
    @Delete()
    // @RequirePermissions('user.delete')
    remove(@Param('id') id: string) {
        return this.customersService.remove(id);
    }
}
