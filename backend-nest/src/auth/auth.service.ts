import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { compare, hash } from 'bcryptjs';
import { Repository } from 'typeorm';
import { AdminUser } from './admin-user.entity';
import { TokenService } from './token.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(AdminUser) private readonly repo: Repository<AdminUser>,
    private readonly tokenService: TokenService,
  ) {}

  async login(password: string) {
    const admin = await this.findAdmin();
    if (!password || !(await compare(password, admin.passwordHash))) {
      throw new BadRequestException('密码错误');
    }
    return { token: this.tokenService.create(), exp: this.tokenService.getTtlSeconds() };
  }

  async changePassword(oldPassword: string, newPassword: string) {
    const admin = await this.findAdmin();
    if (!(await compare(oldPassword, admin.passwordHash))) {
      throw new BadRequestException('旧密码不正确');
    }
    if (!newPassword || newPassword.length < 6) {
      throw new BadRequestException('新密码至少 6 位');
    }
    admin.passwordHash = await hash(newPassword, 10);
    await this.repo.save(admin);
  }

  private async findAdmin(): Promise<AdminUser> {
    const admins = await this.repo.find({ take: 1 });
    const admin = admins[0];
    if (!admin) throw new NotFoundException('管理员账号不存在');
    return admin;
  }
}
