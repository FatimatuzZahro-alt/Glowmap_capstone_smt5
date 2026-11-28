import {
    IsNotEmpty, IsOptional, IsString, IsBoolean, IsArray, MaxLength,
} from 'class-validator';

export class CreateIngredientDto {
    @IsNotEmpty({ message: 'Nama bahan harus diisi'})
    @IsString({ message: 'Nama bahan harus berupa teks' })
    @MaxLength(100, { message: 'Nama bahan maksimal 100 karakter' })
    readonly name: string;

    @IsOptional()
    @IsString({ message: 'Manfaat harus berupa teks' })
    readonly benefit?: string;

    @IsOptional()
    @IsBoolean({ message: 'isAllergen harus true atau false' })
    readonly isAllergen?: boolean;

    // each: true = aturan berlaku untuk setiap elemen di dalam array
    @IsOptional()
    @IsArray({ message: 'Aliases harus berupa daftar' })
    @IsString({ each: true, message: 'Setiap alias harus berupa teks' })
    readonly aliases?: string[];
}