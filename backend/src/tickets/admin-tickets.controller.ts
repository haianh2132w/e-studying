import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import type { AuthUser } from '../common/types/auth-user.js';
import {
  AdminUpdateTicketDto,
  ReplyTicketDto,
  TicketQueryDto,
} from './dto/ticket.dto.js';
import { TicketsService } from './tickets.service.js';

@Roles('ADMIN')
@Controller('admin/tickets')
export class AdminTicketsController {
  constructor(private readonly tickets: TicketsService) {}

  @Get()
  listAll(@Query() query: TicketQueryDto) {
    return this.tickets.listAll(query);
  }

  @Get(':id')
  getById(@Param('id', ParseIntPipe) id: number) {
    return this.tickets.getById(id);
  }

  @Patch(':id')
  update(
    @CurrentUser() admin: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AdminUpdateTicketDto,
  ) {
    return this.tickets.adminUpdate(admin, id, dto);
  }

  @Post(':id/messages')
  reply(
    @CurrentUser() admin: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ReplyTicketDto,
  ) {
    return this.tickets.adminReply(admin, id, dto);
  }

  @HttpCode(200)
  @Delete(':id')
  archive(
    @CurrentUser() admin: AuthUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.tickets.archive(admin, id);
  }

  @Patch(':id/restore')
  restore(@Param('id', ParseIntPipe) id: number) {
    return this.tickets.restore(id);
  }
}
