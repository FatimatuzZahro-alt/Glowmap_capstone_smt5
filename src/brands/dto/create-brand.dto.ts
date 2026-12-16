import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateBrandDto {
    @IsString()
    @IsNotEmpty({ message: 'Nama brand tidak boleh kosong' })
    @MaxLength(100)
    name: string;
}