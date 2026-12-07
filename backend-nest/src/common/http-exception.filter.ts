import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ExceptionFilter,
  HttpException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Response } from 'express';

// 复刻 Spring GlobalExceptionHandler：400/404/500 → { code, message, data }
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    let status = 500;
    let message = '服务器内部错误';

    if (exception instanceof BadRequestException) {
      status = 400;
      message = extractMessage(exception);
    } else if (exception instanceof NotFoundException) {
      status = 404;
      message = extractMessage(exception);
    } else if (exception instanceof UnauthorizedException) {
      status = 401;
      message = '未登录或登录已过期';
    } else {
      console.error(exception);
    }

    res.status(status).json({ code: status, message, data: null });
  }
}

function extractMessage(e: HttpException): string {
  const resp = e.getResponse();
  if (typeof resp === 'string') return resp;
  if (resp && typeof resp === 'object') {
    const msg = (resp as any).message;
    if (typeof msg === 'string') return msg;
    if (Array.isArray(msg) && msg.length) return String(msg[0]);
  }
  return e.message;
}
