import {
    IsBoolean,
    MaxLength,
    IsString,
    IsNotEmpty,
    IsOptional,
} from 'class-validator';

export class CreateRoleDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    readonly name: string;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    readonly description: string;

    @IsOptional()
    @IsBoolean()
    readonly isActive?: boolean;
}