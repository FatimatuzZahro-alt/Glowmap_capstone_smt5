import { IsIn, IsOptional } from 'class-validator';
import { PERIODS } from '../routines.constans.js';
import type { Period } from '../routines.constans.js';

export class RoutineQueryDto {
    // opsional: kosong = kirim pagi dan malam sekaligus
    @IsOptional()
    @IsIn(PERIODS, { message: 'period harus morning atau night' })
    period?: Period;
}