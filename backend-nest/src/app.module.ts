import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiModule } from './ai/ai.module';
import { ArticleModule } from './article/article.module';
import { AuthModule } from './auth/auth.module';
import { AuthMiddleware } from './common/auth.middleware';
import { HttpExceptionFilter } from './common/http-exception.filter';
import { InitDatabase } from './db/init-database';
import { ProfileModule } from './profile/profile.module';
import { ProjectModule } from './project/project.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql' as const,
        // 本地开发用 DB_*；Railway 的 MySQL 插件注入 MYSQLHOST / MYSQLPORT / MYSQLUSER / MYSQLPASSWORD / MYSQLDATABASE
        host: config.get<string>('DB_HOST') || config.get<string>('MYSQLHOST') || 'localhost',
        port: parseInt(config.get<string>('DB_PORT') || config.get<string>('MYSQLPORT') || '3306', 10),
        username: config.get<string>('DB_USER') || config.get<string>('MYSQLUSER') || 'root',
        password: config.get<string>('DB_PASSWORD') || config.get<string>('MYSQLPASSWORD') || '123456',
        database: config.get<string>('DB_NAME') || config.get<string>('MYSQLDATABASE') || 'portfolio',
        charset: 'utf8mb4',
        supportBigNumbers: true,
        bigNumberStrings: false,
        autoLoadEntities: true,
        synchronize: false,
        extra: { multipleStatements: true,allowPublicKeyRetrieval: true },
      }),
    }),
    AuthModule,
    ArticleModule,
    ProjectModule,
    ProfileModule,
    AiModule,
  ],
  providers: [
    { provide: APP_FILTER, useClass: HttpExceptionFilter },
    InitDatabase,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes('api');
  }
}
