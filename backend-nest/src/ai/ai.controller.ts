import {
  BadRequestException,
  Body,
  Controller,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ChatRequest, Message } from './dto/chat.dto';
import { DeepSeekClient } from './deepseek.client';
import { PromptBuilder } from './prompt-builder';
import { RateLimiter } from './rate-limiter';

const MAX_MESSAGES = 10;
const MAX_CONTENT_LENGTH = 2000;

@Controller('api/ai')
export class AiController {
  constructor(
    private readonly deepSeek: DeepSeekClient,
    private readonly promptBuilder: PromptBuilder,
    private readonly rateLimiter: RateLimiter,
  ) {}

  @Post('chat')
  async chat(
    @Body() request: ChatRequest,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    if (!this.deepSeek.isConfigured()) {
      throw new BadRequestException('服务端未配置 DeepSeek API Key');
    }
    if (!this.rateLimiter.allow(this.clientIp(req))) {
      throw new BadRequestException('请求太频繁，请稍后再试');
    }
    const history = this.sanitize(request);
    const systemPrompt = await this.promptBuilder.build();

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    const messages: Message[] = [
      { role: 'system', content: systemPrompt },
      ...history,
    ];

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 300_000);
    res.on('close', () => {
      ctrl.abort();
      clearTimeout(timer);
    });

    try {
      await this.deepSeek.stream(
        messages,
        (token) => res.write(`data:${JSON.stringify({ content: token })}\n\n`),
        ctrl.signal,
      );
      res.end();
    } catch (e) {
      if (!res.writableEnded) res.end();
    } finally {
      clearTimeout(timer);
    }
  }

  private sanitize(request: ChatRequest): Message[] {
    if (!request?.messages?.length) {
      throw new BadRequestException('消息不能为空');
    }
    const result: Message[] = [];
    for (const m of request.messages) {
      if (!m || !m.content || !m.content.trim()) continue;
      if (m.role !== 'user' && m.role !== 'assistant') continue;
      let content = m.content;
      if (content.length > MAX_CONTENT_LENGTH) {
        content = content.slice(0, MAX_CONTENT_LENGTH);
      }
      result.push({ role: m.role, content });
    }
    if (!result.length || result[result.length - 1].role !== 'user') {
      throw new BadRequestException('最后一条消息必须来自用户');
    }
    const from = Math.max(0, result.length - MAX_MESSAGES);
    return result.slice(from);
  }

  private clientIp(req: Request): string {
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string' && forwarded.trim()) {
      return forwarded.split(',')[0].trim();
    }
    return req.socket?.remoteAddress || req.ip || '';
  }
}
