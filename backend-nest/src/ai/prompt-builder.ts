import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Article } from '../article/article.entity';
import { Profile } from '../profile/profile.entity';
import { Skill } from '../profile/skill.entity';

@Injectable()
export class PromptBuilder {
  constructor(
    @InjectRepository(Profile) private readonly profileRepo: Repository<Profile>,
    @InjectRepository(Skill) private readonly skillRepo: Repository<Skill>,
    @InjectRepository(Article) private readonly articleRepo: Repository<Article>,
  ) {}

  async build(): Promise<string> {
    const sb: string[] = [];
    sb.push(
      '你是这个个人作品集网站的 AI 助手，回答要简洁、友好、用中文。' +
        '你只根据下面提供的站内资料回答关于站主的问题；资料里没有的信息不要编造，' +
        '可以说“这个资料里没有提到”。\n\n',
    );

    const profile = await this.profileRepo.findOneBy({ id: 1 });
    if (profile) {
      sb.push('【站主资料】\n');
      this.appendLine(sb, '姓名', profile.name);
      this.appendLine(sb, '专业班级', profile.majorClass);
      this.appendLine(sb, '方向', profile.direction);
      this.appendLine(sb, '个人理念', profile.motto);
      const intro = profile.intro;
      if (intro && intro.trim()) {
        const trimmed = intro.length > 300 ? intro.slice(0, 300) + '…' : intro;
        sb.push('简介：' + trimmed.replace(/\n/g, ' ') + '\n');
      }
      this.appendLine(sb, '邮箱', profile.email);
      this.appendLine(sb, 'GitHub', profile.github);
      sb.push('\n');
    }

    const skills = await this.skillRepo.find({
      order: { sortOrder: 'ASC', id: 'ASC' },
    });
    if (skills.length) {
      const tech = skills
        .filter((s) => s.type === 'tech')
        .map((s) => s.text)
        .join('、');
      const hobby = skills
        .filter((s) => s.type === 'hobby')
        .map((s) => s.text)
        .join('、');
      if (tech.trim()) sb.push('【技术栈】' + tech + '\n');
      if (hobby.trim()) sb.push('【兴趣】' + hobby + '\n');
      sb.push('\n');
    }

    const articles = await this.articleRepo.find({
      where: { status: 'published' },
      order: { date: 'DESC', id: 'DESC' },
      take: 8,
    });
    if (articles.length) {
      sb.push('【已发布文章】\n');
      for (const a of articles) {
        sb.push('- ' + a.title + '：' + (a.summary || '') + '\n');
      }
    }

    return sb.join('');
  }

  private appendLine(sb: string[], label: string, value: string | undefined) {
    if (value && value.trim()) {
      sb.push(label + '：' + value + '\n');
    }
  }
}
