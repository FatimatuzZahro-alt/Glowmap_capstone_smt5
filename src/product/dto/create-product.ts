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

    @IsOptional()
    @IsString({ message: 'Merek harus berupa teks' })
    @MaxLength(100, { message: 'Merek maksimal 100 karakter' })
    readonly brand?: string;

    @IsNotEmpty({ message: 'Kategori harus diisi' })
    @IsIn(PRODUCT_CATEGORIES, {
        message: 'Kategori harus salah satu dari: cleanser, toner, serum, moisturizer, sunscreen',
    })
    readonly category: string;

    @IsOptional()
    @IsUrl({}, { message: 'URL gambar tidak valid' })
    readonly imageUrl?: string;

    // daftar id bahan aktif yang terkandung di produk ini
    @IsOptional()
    @IsArray({ message: 'ingredientIds harus berupa daftar' })
    @IsUUID('4', { each: true, message: 'Setiap id bahan harus berupa UUID' })
    readonly ingredientIds?: string[];
}