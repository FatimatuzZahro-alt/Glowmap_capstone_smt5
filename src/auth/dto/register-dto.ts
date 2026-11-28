import { IsNotEmpty, IsEmail, IsString, MinLength, MaxLength } from 'class-validator';

export class RegisterAuthDto {
    @IsNotEmpty({ message: 'Nama harus diisi' })
    @IsString({ message: 'Nama harus berupa teks' })
    @MaxLength(150, { message: 'Nama maksimal 150 karakter' })
    readonly name: string;

    @IsNotEmpty({ message: 'Email harus diisi' })
    @IsEmail({}, { message: 'Format email tidak valid' })
    readonly email: string;

    @IsNotEmpty({ message: 'Password harus diisi' })
    @MinLength(8, { message: 'Password harus minimal 8 karakter' })
    readonly password: string;

    @IsNotEmpty({ message: 'Konfirmasi password harus diisi' })
    readonly passwordConfirmation: string;
}