import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import type { AuthUser } from '../common/types/auth-user.js';
import { FlashcardsService } from './flashcards.service.js';
import {
  CreateFlashcardDeckDto,
  FlashcardDeckQueryDto,
  RecordFlashcardProgressDto,
  UpdateFlashcardDeckDto,
} from './dto/flashcard.dto.js';

@Controller('flashcards')
export class FlashcardsController {
  constructor(private readonly flashcards: FlashcardsService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Query() q: FlashcardDeckQueryDto) {
    return this.flashcards.listDecks(user, q);
  }

  @Get(':id')
  getOne(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.flashcards.getDeck(user, id);
  }

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateFlashcardDeckDto) {
    return this.flashcards.createDeck(user, dto);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateFlashcardDeckDto,
  ) {
    return this.flashcards.updateDeck(user, id, dto);
  }

  @Delete(':id')
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.flashcards.deleteDeck(user, id);
  }

  @Post('cards/:cardId/progress')
  recordProgress(
    @CurrentUser() user: AuthUser,
    @Param('cardId', ParseIntPipe) cardId: number,
    @Body() dto: RecordFlashcardProgressDto,
  ) {
    return this.flashcards.recordProgress(user, cardId, dto);
  }

  @Post(':id/reset')
  resetProgress(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.flashcards.resetDeckProgress(user, id);
  }
}
