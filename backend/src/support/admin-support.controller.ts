import {
  Body,
  Controller,
  Get,
  Ip,
  Param,
  ParseIntPipe,
  Patch,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { SkipAudit } from '../common/decorators/skip-audit.decorator.js';
import type { AuthUser } from '../common/types/auth-user.js';
import {
  AdminSupportQueryDto,
  HandleSupportRequestDto,
} from './dto/support-request.dto.js';
import { SupportService } from './support.service.js';

@Roles('ADMIN')
@Controller('admin/support-requests')
export class AdminSupportController {
  constructor(private readonly support: SupportService) {}

  @Get()
  list(@Query() query: AdminSupportQueryDto) {
    return this.support.listAdmin(query);
  }

  @Get(':id')
  getOne(@Param('id', ParseIntPipe) id: number) {
    return this.support.getOneAdmin(id);
  }

  @SkipAudit()
  @Patch(':id')
  handle(
    @CurrentUser() admin: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: HandleSupportRequestDto,
    @Ip() ip: string,
  ) {
    return this.support.handleAdmin(admin, id, dto, ip);
  }
}
