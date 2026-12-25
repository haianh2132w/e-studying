import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { OwnershipService } from '../ownership/ownership.service.js';
import { AuthUser } from '../common/types/auth-user.js';
import { PaginationDto } from '../common/dto/pagination.dto.js';
import { InstructorCreateCourseDto } from './dto/instructor-course.dto.js';

@Injectable()
export class InstructorCoursesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ownership: OwnershipService,
  ) {}

  //khóa học của tôi (kể cả khóa đang bị ẩn, để giảng viên còn thấy)
  async listMine(user: AuthUser, { page, limit }: PaginationDto) {
<<<<<<< HEAD
    const where: Prisma.CourseWhereInput = user.role === 'ADMIN' ? {} : { instructorId: user.id };
=======
    const where: Prisma.CourseWhereInput = { instructorId: user.id };
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.course.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          thumbnailUrl: true,
<<<<<<< HEAD
          durationHours: true,
=======
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
          isActive: true,
          price: true,
          salePrice: true,
          category: { select: { id: true, name: true } },
<<<<<<< HEAD
          instructor: { select: { id: true, fullName: true } },
          chapters: {
            orderBy: { position: 'asc' },
            select: {
              id: true,
              title: true,
              position: true,
              status: true,
              lessons: {
                select: {
                  id: true,
                  type: true,
                  resourceUrl: true,
                  fileName: true,
                },
              },
              _count: { select: { lessons: true, quizzes: true } },
            },
          },
          _count: {
            select: {
              chapters: true,
              enrollments: { where: { status: 'ACTIVE' } },
              reviews: true,
            },
          },
=======
          _count: { select: { chapters: true, enrollments: { where: { status: 'ACTIVE' } } } },
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
        },
      }),
      this.prisma.course.count({ where }),
    ]);
<<<<<<< HEAD
    const hasLessonVideo = (l: { type: string; resourceUrl: string | null; fileName: string | null }) =>
      Boolean(l.resourceUrl?.trim()) || /\.(mp4|webm|ogg|mov)$/i.test(l.fileName || '');

    const courseIds = rows.map((r) => r.id);
    const activeStudentsByCourse = new Map<number, number>();
    if (courseIds.length > 0) {
      const [directRows, classRows] = await Promise.all([
        this.prisma.enrollment.findMany({
          where: { courseId: { in: courseIds }, status: 'ACTIVE' },
          select: { courseId: true, userId: true },
        }),
        this.prisma.classCourse.findMany({
          where: { courseId: { in: courseIds }, class: { isActive: true } },
          select: {
            courseId: true,
            class: {
              select: {
                students: { where: { status: 'ACTIVE' }, select: { userId: true } },
              },
            },
          },
        }),
      ]);
      const sets = new Map<number, Set<number>>();
      for (const id of courseIds) sets.set(id, new Set<number>());
      for (const e of directRows) {
        if (e.courseId) sets.get(e.courseId)?.add(e.userId);
      }
      for (const cc of classRows) {
        const s = sets.get(cc.courseId);
        if (!s) continue;
        for (const st of cc.class.students) s.add(st.userId);
      }
      for (const [cid, set] of sets.entries()) {
        activeStudentsByCourse.set(cid, set.size);
      }
    }

    const items = rows.map(({ _count, chapters, ...c }) => {
      const mappedChapters = chapters.map(({ _count: chCount, lessons, ...ch }) => {
        const videosCount = lessons.filter(hasLessonVideo).length;
        const missingVideosCount = Math.max(0, chCount.lessons - videosCount);
        return {
          ...ch,
          lessonsCount: chCount.lessons,
          quizzesCount: chCount.quizzes,
          videosCount,
          missingVideosCount,
          hasVideo: videosCount > 0,
        };
      });
      const lessonsCount = mappedChapters.reduce((sum, ch) => sum + ch.lessonsCount, 0);
      const videosCount = mappedChapters.reduce((sum, ch) => sum + ch.videosCount, 0);
      const chaptersWithVideoCount = mappedChapters.filter((ch) => ch.videosCount > 0).length;
      const chaptersMissingVideoCount = mappedChapters.length - chaptersWithVideoCount;

      return {
        ...c,
        chapters: mappedChapters,
        chaptersCount: _count.chapters,
        chaptersWithVideoCount,
        chaptersMissingVideoCount,
        lessonsCount,
        videosCount,
        missingVideosCount: Math.max(0, lessonsCount - videosCount),
        activeEnrollments: activeStudentsByCourse.get(c.id) ?? _count.enrollments,
        reviewsCount: _count.reviews,
      };
    });
=======
    const items = rows.map(({ _count, ...c }) => ({
      ...c,
      chaptersCount: _count.chapters,
      activeEnrollments: _count.enrollments,
    }));
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  // Giảng viên tự tạo khóa học mới (gán instructorId = user.id)
  async create(user: AuthUser, dto: InstructorCreateCourseDto) {
    const category = await this.prisma.setting.findFirst({
      where: { id: dto.categoryId, type: 'CATEGORY', isActive: true },
      select: { id: true },
    });
    if (!category) throw new NotFoundException('Không tìm thấy danh mục hợp lệ');

    if (dto.salePrice !== undefined && dto.salePrice > dto.price) {
      throw new BadRequestException('Giá khuyến mãi không được lớn hơn giá gốc');
    }

    return this.prisma.course.create({
      data: {
        title: dto.title,
        description: dto.description,
        objectives: dto.objectives,
        thumbnailUrl: dto.thumbnailUrl,
        durationHours: dto.durationHours ?? 0,
        price: dto.price,
        salePrice: dto.salePrice,
        categoryId: dto.categoryId,
        instructorId: user.id,
      },
      select: {
        id: true,
        title: true,
        thumbnailUrl: true,
        isActive: true,
        price: true,
        salePrice: true,
        category: { select: { id: true, name: true } },
      },
    });
  }

  //học viên của khóa (đăng ký trực tiếp hoặc thuộc lớp có chứa khóa này)
  async students(user: AuthUser, courseId: number, { page, limit }: PaginationDto) {
    await this.ownership.assertOwnsCourse(user, courseId);

    const lessonWhere: Prisma.LessonWhereInput = {
      status: 'PUBLISHED',
      chapter: { status: 'PUBLISHED', courseId },
    };
    const where: Prisma.UserWhereInput = {
      OR: [
        { enrollments: { some: { courseId, status: 'ACTIVE' } } },
        {
          classStudents: {
            some: {
              status: 'ACTIVE',
              class: { isActive: true, courses: { some: { courseId } } },
            },
          },
        },
      ],
    };

    const [users, total, totalLessons] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { fullName: 'asc' },
        select: {
          id: true,
          fullName: true,
          email: true,
          avatarUrl: true,
          enrollments: { where: { courseId, status: 'ACTIVE' }, select: { id: true } },
        },
      }),
      this.prisma.user.count({ where }),
      this.prisma.lesson.count({ where: lessonWhere }),
    ]);

    // Tiến độ của cả trang trong MỘT truy vấn (tránh gọi lặp cho từng học viên)
    const ids = users.map((u) => u.id);
    const progress = ids.length
      ? await this.prisma.lessonProgress.groupBy({
          by: ['userId'],
          where: { userId: { in: ids }, lesson: lessonWhere },
          _count: { _all: true },
        })
      : [];
    const done = new Map(progress.map((p) => [p.userId, p._count._all]));

    const items = users.map(({ enrollments, ...u }) => {
      const completed = done.get(u.id) ?? 0;
      return {
        ...u,
        source: enrollments.length > 0 ? 'DIRECT' : 'CLASS',
        completedLessons: completed,
        percent: totalLessons === 0 ? 0 : Math.round((completed / totalLessons) * 100),
      };
    });
    return { items, total, page, limit, totalPages: Math.ceil(total / limit), totalLessons };
  }
}