import {
    IsEmail,
    IsString,
    IsNotEmpty,
    MaxLength,
    MinLength,
} from 'class-validator'

export class CreateCustomers {
    @IsString({ message: 'Nama harus berupa teks' })
    @IsNotEmpty({ message: 'Nama wajib diisi' })
    @MaxLength(100, {message: 'Nama maksimal 100 karakter' })
    readonly name: string;

    @IsEmail({}, {message: 'Email tidak valid' })
    @IsNotEmpty({ message:'Email harus diisi' })
    @MaxLength(50, { message:'Email maksimal 50 karakter' })
    readonly email: string;

    @IsString({ message:'Password harus berupa teks' })
    @IsNotEmpty({ message:'Password harus diisi' })
    @MinLength(8, { message:'Password maksimal 8 karakter' })
    
    readonly password: string;

}