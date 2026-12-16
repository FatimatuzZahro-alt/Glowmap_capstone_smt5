import {
    IsNotEmpty, IsOptional, IsString, IsIn, IsUrl, IsArray, IsUUID, MaxLength,
} from 'class-validator';

// kategori mengikuti urutan rutinitas skincare
export const PRODUCT_CATEGORIES = ['cleanser', 'toner', 'serum', 'moisturizer', 'sunscreen'];

export class CreateProductDto {
    @IsNotEmpty({ message: 'Nama produk harus diisi' })
    @IsString({ message: 'Nama produk harus berupa teks' })
    @MaxLength(150, { message: 'Nama produk maksimal 150 karakter' })
    readonly name: string;

    // id brand yang sudah ada di tabel brands
    @IsUUID('all', { message: 'brandId harus berupa UUID' })
    brandId: string;

    // id kategori yang sudah ada di tabel categories
    @IsUUID('all', { message: 'categoryId harus berupa UUID' })
    categoryId: string;

    @IsOptional()
    @IsUrl({}, { message: 'URL gambar tidak valid' })
    readonly imageUrl?: string;

    @IsOptional()
    @IsArray()
    @IsUUID('all', { each: true })
    ingredientIds?: string[];
}