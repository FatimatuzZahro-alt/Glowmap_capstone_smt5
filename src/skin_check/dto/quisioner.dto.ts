import {
    IsBoolean,
    IsIn,
    IsArray,
    ArrayMinSize,
    ArrayMaxSize,
    ArrayUnique,
    IsOptional,
    isArray
   
} from 'class-validator';
import { ACNE_TYPES, AGE_RANGES, ALLERGIES, COMPLAINTS } from '../skin-check.constants.js';
import type { AcneType, AgeRange, Allergy, Complaint } from '../skin-check.constants.js';

export class QuestionnaireDto {
    @IsIn(AGE_RANGES, { message: 'Usia har'})
    ageRange: AgeRange;

    @IsBoolean({ message: 'sensitivitas harus berupa true atau false'})
    sensitive: boolean;

    @IsArray()
    @ArrayMinSize(1, { message: 'Pilih minimal 1 keluhan '})
    @ArrayMaxSize(5, { message: 'Pilih maksimal 5 keluhan '})
    @ArrayUnique({ message: 'Keluhan tidak boleh terulang' })
    @IsIn(COMPLAINTS, { each: true, message: 'Ada keluhan yang tidak valid' })
    complaints: Complaint[];

    //opsional: kalau kosong, service mengisi "umum"
    @IsOptional()
    @IsIn(ACNE_TYPES, { message: 'Jenis jerawat tidak valid' })
    acneType?: AcneType;

    @IsBoolean({ message: 'Harus pilih ya atau tidak' })
    pregnant: boolean;

    @IsBoolean({ message: 'breastfeeding harus true atau false' })
    breastfeeding: boolean;

    @IsArray()
    @ArrayMinSize(1, { message: 'Pilih alergi, kalau tidak ada pilih "tidak ada"' })
    @ArrayUnique({ message: 'Alergi tidak boleh terulang' })
    @IsIn(ALLERGIES, { each: true, message: 'Ada alergi yang tidak valid' })
    allergies: Allergy[];

}