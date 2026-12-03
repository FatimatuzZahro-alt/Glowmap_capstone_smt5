import {
    IsOptional,
    IsString,   
    IsUrl,
    MaxLength
} from 'class-validator';

//sementara foto bakal dikirim bentuk URL, nanti diganti ke bentuk file ke supabase
export class CreateSkinCheckDto {
    @IsOptional()
    @IsString()
    @IsUrl()
    @MaxLength(500)
    photoUrl?: string;
}