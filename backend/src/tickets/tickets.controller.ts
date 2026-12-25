import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { AuthUser } from '../common/types/auth-user.js';
import {
  CreateTicketDto,
  ReplyTicketDto,
  TicketQueryDto,
} from './dto/ticket.dto.js';
import { TicketsService } from './tickets.service.js';

@Controller('tickets')
export class TicketsController {
  constructor(private readonly tickets: TicketsService) {}

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateTicketDto) {
    return this.tickets.create(user, dto);
  }

  @Get('me')
  listMine(@CurrentUser() user: AuthUser, @Query() query: TicketQueryDto) {
    return this.tickets.listMine(user.id, query);
  }

  @Get('me/:id')
  getMine(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.tickets.getMine(user.id, id);
  }

  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @Post('me/:id/messages')
  replyMine(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ReplyTicketDto,
  ) {
    return this.tickets.replyMine(user, id, dto);
  }

  @Patch('me/:id/close')
  closeMine(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.tickets.closeMine(user, id);
  }
}
