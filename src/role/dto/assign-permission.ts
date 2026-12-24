//disini buat nempelin satu permission ke satu role
import { IsUUID } from 'class-validator';

export class AssignPermission {
    @IsUUID(undefined, { message: 'Permission ID harus berupa UUID yang valid' })
    readonly permissionId: string;
}