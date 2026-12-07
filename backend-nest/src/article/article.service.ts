import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ArticleRequest } from './dto/article.dto';
import { Article } from './article.entity';

@Injectable()
export class ArticleService {
  constructor(
    @InjectRepository(Article) private readonly repo: Repository<Article>,
  ) {}

  listPublished() {
    return this.repo.find({
      where: { status: 'published' },
      order: { date: 'DESC', id: 'DESC' },
    });
  }

  listAll() {
    return this.repo.find({ order: { date: 'DESC', id: 'DESC' } });
  }

  async get(id: number): Promise<Article> {
    const article = await this.repo.findOneBy({ id });
    if (!article) throw new NotFoundException('文章不存在');
    return article;
  }

  async create(request?: ArticleRequest): Promise<Article> {
    if (!request?.title?.trim()) {
      throw new BadRequestException('标题不能为空');
    }
    const article = new Article();
    article.title = request.title.trim();
    article.summary = request.summary ?? '';
    article.content = request.content ?? '';
    article.tag = request.tag?.trim() ? request.tag : '随笔';
    article.status = request.draft === true ? 'draft' : 'published';
    article.date = today();
    article.readTime = calcReadTime(article.content);
    return this.repo.save(article);
  }

  async update(id: number, request?: ArticleRequest): Promise<Article> {
    const article = await this.get(id);
    if (request?.title != null) {
      if (!request.title.trim()) throw new BadRequestException('标题不能为空');
      article.title = request.title.trim();
    }
    if (request?.summary != null) article.summary = request.summary;
    if (request?.content != null) {
      article.content = request.content;
      article.readTime = calcReadTime(request.content);
    }
    if (request?.tag != null && request.tag.trim()) article.tag = request.tag;
    if (request?.draft === true && article.status === 'published') {
      article.status = 'draft';
    }
    return this.repo.save(article);
  }

  async changeStatus(id: number, status?: string): Promise<Article> {
    if (status !== 'published' && status !== 'draft') {
      throw new BadRequestException('状态只能是 published 或 draft');
    }
    const article = await this.get(id);
    if (status === 'published' && article.status !== 'published') {
      article.date = today();
    }
    article.status = status;
    return this.repo.save(article);
  }

  async delete(id: number): Promise<void> {
    const article = await this.repo.findOneBy({ id });
    if (!article) throw new NotFoundException('文章不存在');
    await this.repo.remove(article);
  }
}

function today(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function calcReadTime(content: string | null | undefined): number {
  const length = content ? content.length : 0;
  return Math.max(1, Math.ceil(length / 200));
}
