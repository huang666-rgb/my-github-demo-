import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { hash } from 'bcryptjs';
import { Repository } from 'typeorm';
import { AdminUser } from './admin-user.entity';

// 首次启动创建管理员 admin，之后改密只写库，重启不覆盖
@Injectable()
export class AdminInitializer implements OnModuleInit {
  private readonly logger = new Logger(AdminInitializer.name);

  constructor(
    @InjectRepository(AdminUser) private readonly repo: Repository<AdminUser>,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit() {
    if ((await this.repo.count()) > 0) return;
    const initPassword = this.config.get<string>('APP_ADMIN_PASSWORD', '12345678');
    const admin = new AdminUser();
    admin.username = 'admin';
    admin.passwordHash = await hash(initPassword, 10);
    await this.repo.save(admin);
    this.logger.log('已创建默认管理员 admin（请登录后尽快修改密码）');
  }
}
