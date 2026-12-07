import { Controller, Get, NotFoundException, Param } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ok } from '../common/api-result';
import { Project } from './project.entity';

@Controller('api/projects')
export class ProjectController {
  constructor(
    @InjectRepository(Project) private readonly repo: Repository<Project>,
  ) {}

  @Get()
  async list() {
    return ok(await this.repo.find({ order: { sortOrder: 'ASC', id: 'ASC' } }));
  }

  @Get(':id')
  async detail(@Param('id') id: number) {
    const project = await this.repo.findOneBy({ id });
    if (!project) throw new NotFoundException('项目不存在');
    return ok(project);
  }
}
