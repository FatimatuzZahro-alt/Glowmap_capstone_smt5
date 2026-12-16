//file ini untuk mengambil id pengguna yang sedang login di controller.


import { createParamDecorator, ExecutionContext } from '@nestjs/common';

// Pemakaian di controller: findAll(@CurrentUserId() userId: string)
// Payload token berisi { sub, email }, jadi id user ada di field "sub".
// Nama field itu hanya ditulis di sini, tidak di tiap method
export const CurrentUserId = createParamDecorator(
    (_data: unknown, ctx: ExecutionContext): string => {
        return ctx.switchToHttp().getRequest().user.sub;
    },
);