import { PartialType } from '@nestjs/mapped-types';
import { CreateProductDto } from './create-product.js';

export class UpdateProductDto extends PartialType(CreateProductDto) {}