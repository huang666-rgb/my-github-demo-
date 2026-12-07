import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { ok } from '../common/api-result';
import { ProfileService } from './profile.service';
import { ProfileRequest, SkillRequest } from './dto/profile.dto';

@Controller('api')
export class ProfileController {
  constructor(private readonly service: ProfileService) {}

  @Get('profile')
  async get() {
    return ok(await this.service.getProfile());
  }

  @Put('profile')
  async update(@Body() body: ProfileRequest) {
    return ok(await this.service.updateProfile(body));
  }

  @Post('skills')
  async addSkill(@Body() body: SkillRequest) {
    return ok(await this.service.addSkill(body));
  }

  @Delete('skills/:id')
  async removeSkill(@Param('id') id: number) {
    await this.service.removeSkill(id);
    return ok(null);
  }
}
