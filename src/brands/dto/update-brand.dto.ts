import { PartialType } from '@nestjs/mapped-types';
import { CreateBrandDto } from './create-brand.dto.js';

// semua field jadi opsional (untuk PATCH)
export class UpdateBrandDto extends PartialType(CreateBrandDto) {

}