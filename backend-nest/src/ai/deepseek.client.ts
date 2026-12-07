import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Message } from './dto/chat.dto';

@Injectable()
export class DeepSeekClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly model: string;

  constructor(config: ConfigService) {
    this.apiKey = config.get<string>('DEEPSEEK_API_KEY', '');
    this.baseUrl = config.get<string>(
      'DEEPSEEK_BASE_URL',
      'https://api.deepseek.com',
    );
    this.model = config.get<string>('DEEPSEEK_MODEL', 'deepseek-chat');
  }

  isConfigured(): boolean {
    return !!this.apiKey && this.apiKey.trim().length > 0;
  }

  async stream(
    messages: Message[],
    onToken: (token: string) => void,
    signal?: AbortSignal,
  ): Promise<void> {
    const resp = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({ model: this.model, stream: true, messages }),
      signal,
    });
    if (resp.status !== 200) {
      throw new Error(`DeepSeek 接口返回 ${resp.status}`);
    }
    if (!resp.body) throw new Error('DeepSeek 接口返回空响应');

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buf = '';
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      let nl: number;
      while ((nl = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (!data || data === '[DONE]') continue;
        try {
          const obj = JSON.parse(data);
          const content = obj?.choices?.[0]?.delta?.content;
          if (content) onToken(content);
        } catch {
          // 忽略无法解析的帧
        }
      }
    }
  }
}
