import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Article } from '../article/article.entity';
import { Profile } from '../profile/profile.entity';
import { Skill } from '../profile/skill.entity';
import { AiController } from './ai.controller';
import { DeepSeekClient } from './deepseek.client';
import { PromptBuilder } from './prompt-builder';
import { RateLimiter } from './rate-limiter';

@Module({
  imports: [TypeOrmModule.forFeature([Profile, Skill, Article])],
  controllers: [AiController],
  providers: [DeepSeekClient, PromptBuilder, RateLimiter],
})
export class AiModule {}
