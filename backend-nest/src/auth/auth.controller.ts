import { Body, Controller, Post, Put } from '@nestjs/common';
import { ok } from '../common/api-result';
import { AuthService } from './auth.service';

@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() body: { password?: string }) {
    return ok(await this.authService.login(body?.password));
  }

  @Put('password')
  async changePassword(
    @Body() body: { oldPassword?: string; newPassword?: string },
  ) {
    await this.authService.changePassword(body?.oldPassword, body?.newPassword);
    return ok(null);
  }
}
