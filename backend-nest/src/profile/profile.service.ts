import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Profile } from './profile.entity';
import { Skill } from './skill.entity';
import { ProfileRequest, SkillRequest } from './dto/profile.dto';

@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(Profile) private readonly profileRepo: Repository<Profile>,
    @InjectRepository(Skill) private readonly skillRepo: Repository<Skill>,
  ) {}

  async getProfile() {
    let profile = await this.profileRepo.findOneBy({ id: 1 });
    if (!profile) {
      profile = new Profile();
      profile.id = 1;
    }
    const skills = await this.skillRepo.find({
      order: { sortOrder: 'ASC', id: 'ASC' },
    });
    return { profile, skills };
  }

  async updateProfile(request?: ProfileRequest) {
    let profile = await this.profileRepo.findOneBy({ id: 1 });
    if (!profile) {
      profile = new Profile();
      profile.id = 1;
    }
    if (request?.name != null) profile.name = request.name;
    if (request?.majorClass != null) profile.majorClass = request.majorClass;
    if (request?.direction != null) profile.direction = request.direction;
    if (request?.intro != null) profile.intro = request.intro;
    if (request?.motto != null) profile.motto = request.motto;
    if (request?.email != null) profile.email = request.email;
    if (request?.github != null) profile.github = request.github;
    if (request?.avatarUrl != null) profile.avatarUrl = request.avatarUrl;
    if (request?.photoUrl != null) profile.photoUrl = request.photoUrl;
    await this.profileRepo.save(profile);
    return this.getProfile();
  }

  async addSkill(request?: SkillRequest): Promise<Skill> {
    if (!request?.text?.trim()) {
      throw new BadRequestException('技能名称不能为空');
    }
    const skills = await this.skillRepo.find({
      order: { sortOrder: 'ASC', id: 'ASC' },
    });
    const nextOrder =
      skills.reduce((max, s) => Math.max(max, s.sortOrder ?? 0), 0) + 1;
    const skill = new Skill();
    skill.type = request.type === 'hobby' ? 'hobby' : 'tech';
    skill.text = request.text.trim();
    skill.detail = request.detail == null ? '' : request.detail.trim();
    skill.sortOrder = nextOrder;
    return this.skillRepo.save(skill);
  }

  async removeSkill(id: number): Promise<void> {
    const skill = await this.skillRepo.findOneBy({ id });
    if (!skill) throw new NotFoundException('技能不存在');
    await this.skillRepo.remove(skill);
  }
}
