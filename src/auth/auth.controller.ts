import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { RegisterAuthDto } from './dto/register-dto.js';
import { LoginAuthDto } from './dto/login-dto.js';
import { Public } from '../auth/public-decorator.js';


@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) {}

    @Public() //boleh diakses tanpa token
    @Post('register')
    register(@Body() dto: RegisterAuthDto) {
        return this.authService.register(dto);
    }
 
    @Public()
    @HttpCode(HttpStatus.OK) //login mengambalikkan 200, bukan 201)
    @Post('login')
    LoginAuthDto(@Body() dto: LoginAuthDto) {
        return this.authService.login(dto);
    }

    @Public()
    @HttpCode(HttpStatus.OK)
    @Post('login/admin')
    loginAdmin(@Body() dto: LoginAuthDto) {
        return this.authService.loginAdmin(dto);
}
}