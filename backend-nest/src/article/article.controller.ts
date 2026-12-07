import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { TokenService } from '../auth/token.service';
import { ok } from '../common/api-result';
import { ArticleService } from './article.service';
import { ArticleRequest, StatusRequest } from './dto/article.dto';

@Controller('api')
export class ArticleController {
  constructor(
    private readonly service: ArticleService,
    private readonly tokenService: TokenService,
  ) {}

  @Get('articles')
  async list(
    @Query('status') status: string | undefined,
    @Req() req: Request,
  ) {
    const s = status ?? 'published';
    if (s !== 'published') {
      if (!this.hasValidToken(req)) throw new NotFoundException('文章不存在');
      return ok(await this.service.listAll());
    }
    return ok(await this.service.listPublished());
  }

  @Get('articles/:id')
  async detail(@Param('id') id: number, @Req() req: Request) {
    const article = await this.service.get(id);
    if (article.status === 'draft' && !this.hasValidToken(req)) {
      throw new NotFoundException('文章不存在');
    }
    return ok(article);
  }

  @Get('admin/articles')
  async adminList() {
    return ok(await this.service.listAll());
  }

  @Post('articles')
  async create(@Body() body: ArticleRequest) {
    return ok(await this.service.create(body));
  }

  @Put('articles/:id')
  async update(@Param('id') id: number, @Body() body: ArticleRequest) {
    return ok(await this.service.update(id, body));
  }

  @Patch('articles/:id/status')
  async changeStatus(@Param('id') id: number, @Body() body: StatusRequest) {
    return ok(await this.service.changeStatus(id, body?.status));
  }

  @Delete('articles/:id')
  async delete(@Param('id') id: number) {
    await this.service.delete(id);
    return ok(null);
  }

  private hasValidToken(req: Request): boolean {
    const header = req.headers['authorization'];
    return (
      !!header &&
      header.startsWith('Bearer ') &&
      this.tokenService.verify(header.slice(7))
    );
  }
}
