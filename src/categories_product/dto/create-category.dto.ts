import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

export class CreateCategoryDto {
    @IsString()
    @IsNotEmpty({ message: 'Nama kategori tidak boleh kosong' })
    @MaxLength(100)
    name: string;

    // huruf kecil, angka, dan tanda hubung saja, misalnya "moisturizer"
    @IsString()
    @Matches(/^[a-z0-9-]+$/, {
        message: 'slug hanya boleh huruf kecil, angka, dan tanda hubung',
    })
    @MaxLength(50)
    slug: string;
}