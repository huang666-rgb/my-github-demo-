import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'crypto';

// 轻量 token：base64url(payload).base64url(HmacSHA256(payload))，payload 含 sub/exp
@Injectable()
export class TokenService {
  private readonly secret: string;
  private readonly ttlSeconds: number;

  constructor(config: ConfigService) {
    this.secret = config.get<string>(
      'APP_AUTH_SECRET',
      'please-change-this-secret-in-production',
    );
    this.ttlSeconds =
      parseInt(config.get<string>('APP_AUTH_TTL_HOURS', '12'), 10) * 3600;
  }

  getTtlSeconds(): number {
    return this.ttlSeconds;
  }

  create(): string {
    const payload = JSON.stringify({
      sub: 'admin',
      exp: Math.floor(Date.now() / 1000) + this.ttlSeconds,
    });
    const body = Buffer.from(payload, 'utf8').toString('base64url');
    return `${body}.${this.sign(body)}`;
  }

  verify(token: string): boolean {
    if (!token) return false;
    const idx = token.lastIndexOf('.');
    if (idx <= 0 || idx === token.length - 1) return false;
    const body = token.slice(0, idx);
    const sig = token.slice(idx + 1);
    if (!this.safeEqual(this.sign(body), sig)) return false;
    try {
      const payload = JSON.parse(
        Buffer.from(body, 'base64url').toString('utf8'),
      );
      return payload.exp > Math.floor(Date.now() / 1000);
    } catch {
      return false;
    }
  }

  private sign(data: string): string {
    return createHmac('sha256', this.secret).update(data).digest('base64url');
  }

  private safeEqual(a: string, b: string): boolean {
    const ab = Buffer.from(a);
    const bb = Buffer.from(b);
    if (ab.length !== bb.length) return false;
    return timingSafeEqual(ab, bb);
  }
}
