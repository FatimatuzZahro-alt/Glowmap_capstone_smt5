import {
    Body, Controller, Delete, Get, Param, ParseBoolPipe, ParseUUIDPipe, Post, Put, Query,
} from '@nestjs/common';
import { IngredientsService } from './ingredients.service.js';
import { CreateIngredientDto } from './dto/create-ingredients.js';
import { RequirePermissions } from '../common/decorators/permissions.decorator.js';

@Controller('ingredients')
export class IngredientsController {
    constructor(private ingredientService: IngredientsService) {}

    // GET /ingredients atau GET /ingredients?allergen=true
    // ParseBoolPipe mengubah teks "true"/"false" jadi boolean. optional: boleh tidak diisi
    @Get()
    @RequirePermissions('ingredient.view')
    getAllIngredients(
        @Query('allergen', new ParseBoolPipe({ optional: true })) allergen?: boolean,
    ) {
        return this.ingredientService.findAll(allergen);
    }

    // ParseUUIDPipe menolak id yang bukan UUID dengan 400 (bukan 500)
    @Get(':id')
    @RequirePermissions('ingredient.view')
    getIngredientById(@Param('id', ParseUUIDPipe) id: string) {
        return this.ingredientService.findOne(id);
    }

    @Post()
    @RequirePermissions('ingredient.create')
    createIngredient(@Body() ingredient: CreateIngredientDto) {
        return this.ingredientService.create(ingredient);
    }

    @Put(':id')
    @RequirePermissions('ingredient.edit')
    updateIngredient(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() ingredient: CreateIngredientDto,
    ) {
        return this.ingredientService.update(id, ingredient);
    }

    @Delete(':id')
    @RequirePermissions('ingredient.delete')
    deleteIngredient(@Param('id', ParseUUIDPipe) id: string) {
        return this.ingredientService.delete(id);
    }
}