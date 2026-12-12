import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Public } from '../common/decorators/public.decorator.js';
import { PaginationDto } from '../common/dto/pagination.dto.js';
import type { AuthUser } from '../common/types/auth-user.js';
import { UpsertCourseReviewDto } from './dto/course-review.dto.js';
import { ReviewsService } from './reviews.service.js';

@Controller('courses/:courseId/reviews')
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Public()
  @Get()
  list(
    @Param('courseId', ParseIntPipe) courseId: number,
    @Query() query: PaginationDto,
    @CurrentUser() user: AuthUser | null,
  ) {
    return this.reviews.listByCourse(courseId, query, user ?? null);
  }

  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @Post()
  upsert(
    @CurrentUser() user: AuthUser,
    @Param('courseId', ParseIntPipe) courseId: number,
    @Body() dto: UpsertCourseReviewDto,
  ) {
    return this.reviews.upsert(user, courseId, dto);
  }

  @HttpCode(200)
  @Delete('me')
  removeMine(
    @CurrentUser() user: AuthUser,
    @Param('courseId', ParseIntPipe) courseId: number,
  ) {
    return this.reviews.removeMine(user, courseId);
  }
}
