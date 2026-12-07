import { Injectable } from '@nestjs/common';

const LIMIT = 10;
const WINDOW_MILLIS = 60_000;

// 简单按 IP 限流：窗口时间内最多 N 次
@Injectable()
export class RateLimiter {
  private readonly hits = new Map<string, number[]>();

  allow(ip: string | null | undefined): boolean {
    const now = Date.now();
    const key = ip || 'unknown';
    let queue = this.hits.get(key);
    if (!queue) {
      queue = [];
      this.hits.set(key, queue);
    }
    while (queue.length && now - queue[0] > WINDOW_MILLIS) {
      queue.shift();
    }
    if (queue.length >= LIMIT) return false;
    queue.push(now);
    return true;
  }
}
