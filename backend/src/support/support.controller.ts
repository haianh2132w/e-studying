import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import type { AuthUser } from '../common/types/auth-user.js';
import {
  CreateSupportRequestDto,
  MySupportQueryDto,
} from './dto/support-request.dto.js';
import { SupportService } from './support.service.js';

@Roles('STUDENT', 'INSTRUCTOR')
@Controller('support-requests')
export class SupportController {
  constructor(private readonly support: SupportService) {}

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post()
  create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateSupportRequestDto,
  ) {
    return this.support.create(user, dto);
  }

  @Get('me')
  listMine(
    @CurrentUser() user: AuthUser,
    @Query() query: MySupportQueryDto,
  ) {
    return this.support.listMine(user, query);
  }
}
