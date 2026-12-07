import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { TokenService } from '../auth/token.service';

// 复刻 Spring AuthInterceptor 的鉴权规则
@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(private readonly tokenService: TokenService) {}

  use(req: Request, res: Response, next: NextFunction) {
    const method = req.method.toUpperCase();
    if (method === 'OPTIONS') return next();

    const path = req.baseUrl + req.path;
    const needAuth =
      path.startsWith('/api/admin/') ||
      (method !== 'GET' && !isPublicWrite(path));

    if (!needAuth) return next();

    const header = req.headers['authorization'];
    if (
      header &&
      header.startsWith('Bearer ') &&
      this.tokenService.verify(header.slice(7))
    ) {
      return next();
    }

    res
      .status(401)
      .setHeader('Content-Type', 'application/json;charset=UTF-8')
      .json({ code: 401, message: '未登录或登录已过期', data: null });
  }
}

const isPublicWrite = (p: string) =>
  p === '/api/auth/login' || p === '/api/ai/chat';
