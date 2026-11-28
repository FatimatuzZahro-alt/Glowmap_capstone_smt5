import { IsBoolean } from 'class-validator';

export class UpdateReminderDto {
    // true = pengingat aktif, false = nonaktif
    @IsBoolean({ message: 'Nilai enabled harus true atau false' })
    readonly enabled: boolean;
}