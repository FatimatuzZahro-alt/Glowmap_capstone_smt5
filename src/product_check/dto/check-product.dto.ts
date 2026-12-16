import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CheckProductDto {
    // teks komposisi hasil OCR (sudah diperbaiki pengguna di kotak teks)
    @IsString()
    @IsNotEmpty({ message: 'Teks komposisi tidak boleh kosong' })
    @MaxLength(5000, { message: 'Teks komposisi terlalu panjang' })
    composition: string;
}