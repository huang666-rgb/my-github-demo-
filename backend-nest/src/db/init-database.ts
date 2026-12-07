import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { readFileSync } from 'fs';
import { join } from 'path';
import { DataSource } from 'typeorm';

// 启动时执行 schema.sql / data.sql（幂等：IF NOT EXISTS + WHERE NOT EXISTS）
@Injectable()
export class InitDatabase implements OnModuleInit {
  private readonly logger = new Logger(InitDatabase.name);

  constructor(private readonly dataSource: DataSource) {}

  async onModuleInit() {
    const schema = readFileSync(join(__dirname, 'schema.sql'), 'utf8');
    const data = readFileSync(join(__dirname, 'data.sql'), 'utf8');
    await this.dataSource.query(schema);
    await this.dataSource.query(data);
    this.logger.log('数据库 schema/data 初始化完成');
  }
}
