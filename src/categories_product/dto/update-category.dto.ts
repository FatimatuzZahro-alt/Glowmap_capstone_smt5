//PartialType sudah otomatis membuat semua field CreateCategoryDto 
// (termasuk name dan slug) menjadi opsional,jadi tidak perlu ditulis ulang.
import { PartialType } from '@nestjs/mapped-types';
import { CreateCategoryDto } from './create-category.dto.js';

export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}