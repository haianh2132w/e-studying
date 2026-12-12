import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { AccessService } from '../access/access.service.js';
import { AuthUser } from '../common/types/auth-user.js';
import { PaginationDto } from '../common/dto/pagination.dto.js';
import { toPlainText } from '../common/utils/sanitize.js';
import { UpsertCourseReviewDto } from './dto/course-review.dto.js';

const REVIEW_SELECT = {
  id: true,
  courseId: true,
  rating: true,
  comment: true,
  createdAt: true,
  updatedAt: true,
  user: {
    select: {
      id: true,
      fullName: true,
      avatarUrl: true,
    },
  },
} satisfies Prisma.CourseReviewSelect;

@Injectable()
export class ReviewsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: AccessService,
  ) {}

  private async assertActiveCourse(courseId: number) {
    const course = await this.prisma.course.findFirst({
      where: { id: courseId, isActive: true },
      select: { id: true },
    });
    if (!course) throw new NotFoundException('Không tìm thấy khóa học');
  }

  private async canStudentReview(user: AuthUser, courseId: number) {
    if (user.role !== 'STUDENT') return false;
    return this.access.canAccessCourse(user, courseId);
  }

  async getSummary(courseId: number) {
    const groups = await this.prisma.courseReview.groupBy({
      by: ['rating'],
      where: { courseId },
      _count: { _all: true },
    });

    const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let totalReviews = 0;
    let totalScore = 0;
    for (const g of groups) {
      const count = g._count._all;
      distribution[g.rating] = count;
      totalReviews += count;
      totalScore += g.rating * count;
    }

    const averageRating =
      totalReviews > 0 ? Math.round((totalScore / totalReviews) * 10) / 10 : 0;

    return { averageRating, totalReviews, distribution };
  }

  async listByCourse(courseId: number, query: PaginationDto, user: AuthUser | null) {
    await this.assertActiveCourse(courseId);

    const { page, limit } = query;
    const where: Prisma.CourseReviewWhereInput = { courseId };

    const [items, total, summary, myReview, canReview] = await Promise.all([
      this.prisma.courseReview.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { updatedAt: 'desc' },
        select: REVIEW_SELECT,
      }),
      this.prisma.courseReview.count({ where }),
      this.getSummary(courseId),
      user
        ? this.prisma.courseReview.findUnique({
            where: { courseId_userId: { courseId, userId: user.id } },
            select: REVIEW_SELECT,
          })
        : Promise.resolve(null),
      user ? this.canStudentReview(user, courseId) : Promise.resolve(false),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      summary,
      myReview,
      canReview,
    };
  }

  async upsert(user: AuthUser, courseId: number, dto: UpsertCourseReviewDto) {
    await this.assertActiveCourse(courseId);

    if (user.role !== 'STUDENT') {
      throw new ForbiddenException('Chỉ học viên mới có thể đánh giá khóa học');
    }

    const allowed = await this.access.canAccessCourse(user, courseId);
    if (!allowed) {
      throw new ForbiddenException('Bạn cần đăng ký khóa học để đánh giá');
    }

    const cleanComment = toPlainText(dto.comment);
    if (!cleanComment) {
      throw new BadRequestException('Nội dung bình luận đánh giá không được để trống');
    }

    const review = await this.prisma.courseReview.upsert({
      where: { courseId_userId: { courseId, userId: user.id } },
      create: {
        courseId,
        userId: user.id,
        rating: dto.rating,
        comment: cleanComment,
      },
      update: {
        rating: dto.rating,
        comment: cleanComment,
      },
      select: REVIEW_SELECT,
    });

    const summary = await this.getSummary(courseId);
    return { review, summary };
  }

  async removeMine(user: AuthUser, courseId: number) {
    await this.assertActiveCourse(courseId);
    const result = await this.prisma.courseReview.deleteMany({
      where: { courseId, userId: user.id },
    });
    if (result.count === 0) {
      throw new NotFoundException('Không tìm thấy đánh giá của bạn');
    }
    const summary = await this.getSummary(courseId);
    return { deleted: true, summary };
  }
}
