import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { AuthUser } from '../../common/types/auth-user.js';
import { paginateResult } from '../../common/dto/pagination.dto.js';
import {
  AdminAddCourseStudentDto,
  AdminCourseStudentQueryDto,
} from '../dto/admin-course-student.dto.js';

const ENROLLMENT_SELECT = {
  id: true,
  status: true,
  pricePaid: true,
  enrolledAt: true,
  userId: true,
  courseId: true,
  user: {
    select: {
      id: true,
      fullName: true,
      username: true,
      email: true,
      avatarUrl: true,
      isActive: true,
      role: { select: { name: true } },
    },
  },
  course: {
    select: {
      id: true,
      title: true,
      isActive: true,
      category: { select: { id: true, name: true } },
      instructor: { select: { id: true, fullName: true } },
    },
  },
  payment: {
    select: {
      id: true,
      method: true,
      status: true,
      amount: true,
      paidAt: true,
    },
  },
} satisfies Prisma.EnrollmentSelect;

@Injectable()
export class AdminCourseStudentsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: AdminCourseStudentQueryDto) {
    const { page, limit, q, courseId, status } = query;
    const keyword = q?.trim();
    const effectiveStatus = status ?? 'ACTIVE';

    const where: Prisma.EnrollmentWhereInput = {
      courseId: courseId ?? { not: null },
      ...(effectiveStatus !== 'ALL' && { status: effectiveStatus }),
      ...(keyword && {
        OR: [
          { user: { fullName: { contains: keyword } } },
          { user: { email: { contains: keyword } } },
          { user: { username: { contains: keyword } } },
          { course: { title: { contains: keyword } } },
        ],
      }),
    };

    const summaryWhere: Prisma.EnrollmentWhereInput = {
      courseId: courseId ?? { not: null },
      status: 'ACTIVE',
    };

    const [rows, total, totalActiveEnrollments, distinctStudents, distinctCourses] =
      await this.prisma.$transaction([
        this.prisma.enrollment.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          orderBy: { enrolledAt: 'desc' },
          select: ENROLLMENT_SELECT,
        }),
        this.prisma.enrollment.count({ where }),
        this.prisma.enrollment.count({ where: summaryWhere }),
        this.prisma.enrollment.groupBy({
          by: ['userId'],
          where: summaryWhere,
          orderBy: { userId: 'asc' },
        }),
        this.prisma.enrollment.groupBy({
          by: ['courseId'],
          where: summaryWhere,
          orderBy: { courseId: 'asc' },
        }),
      ]);

    const pageCourseIds = Array.from(
      new Set(rows.map((r) => r.courseId).filter((id): id is number => id !== null)),
    );
    const pageUserIds = Array.from(new Set(rows.map((r) => r.userId)));

    const totalLessonsByCourse = new Map<number, number>();
    const completedByPair = new Map<string, number>();

    if (pageCourseIds.length > 0) {
      const [publishedLessons, progressRows] = await Promise.all([
        this.prisma.lesson.findMany({
          where: {
            status: 'PUBLISHED',
            chapter: { status: 'PUBLISHED', courseId: { in: pageCourseIds } },
          },
          select: {
            id: true,
            chapter: { select: { courseId: true } },
          },
        }),
        pageUserIds.length > 0
          ? this.prisma.lessonProgress.findMany({
              where: {
                userId: { in: pageUserIds },
                lesson: {
                  status: 'PUBLISHED',
                  chapter: { status: 'PUBLISHED', courseId: { in: pageCourseIds } },
                },
              },
              select: {
                userId: true,
                lesson: { select: { chapter: { select: { courseId: true } } } },
              },
            })
          : Promise.resolve([]),
      ]);

      for (const lesson of publishedLessons) {
        const cid = lesson.chapter.courseId;
        totalLessonsByCourse.set(cid, (totalLessonsByCourse.get(cid) ?? 0) + 1);
      }

      for (const p of progressRows) {
        const key = `${p.userId}:${p.lesson.chapter.courseId}`;
        completedByPair.set(key, (completedByPair.get(key) ?? 0) + 1);
      }
    }

    const items = rows.map((row) => {
      const cid = row.courseId ?? 0;
      const totalLessons = totalLessonsByCourse.get(cid) ?? 0;
      const completedLessons = completedByPair.get(`${row.userId}:${cid}`) ?? 0;
      const percent =
        totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);
      return {
        ...row,
        pricePaid: Number(row.pricePaid),
        completedLessons,
        totalLessons,
        percent,
      };
    });

    return {
      ...paginateResult(items, total, page, limit),
      summary: {
        totalActiveEnrollments,
        uniqueStudents: distinctStudents.length,
        coursesWithStudents: distinctCourses.length,
      },
    };
  }

  async add(admin: AuthUser, dto: AdminAddCourseStudentDto, ip?: string) {
    const keyword = dto.emailOrUsername?.trim();
    if (!dto.userId && !keyword) {
      throw new BadRequestException(
        'Vui lòng chọn học viên hoặc nhập email / tên đăng nhập',
      );
    }

    const course = await this.prisma.course.findUnique({
      where: { id: dto.courseId },
      select: { id: true, title: true },
    });
    if (!course) {
      throw new NotFoundException('Không tìm thấy khóa học');
    }

    const target = await this.prisma.user.findFirst({
      where: dto.userId
        ? { id: dto.userId, isActive: true, role: { name: 'STUDENT' } }
        : {
            isActive: true,
            role: { name: 'STUDENT' },
            OR: [{ email: keyword!.toLowerCase() }, { username: keyword }],
          },
      select: { id: true, fullName: true, email: true },
    });
    if (!target) {
      throw new BadRequestException('Không tìm thấy học viên hợp lệ');
    }

    const existing = await this.prisma.enrollment.findFirst({
      where: { userId: target.id, courseId: course.id },
      select: { id: true, status: true },
    });
    if (existing?.status === 'ACTIVE') {
      throw new ConflictException('Học viên đã có trong khóa học này');
    }

    const saved = await this.prisma.$transaction(async (tx) => {
      const enrollment = existing
        ? await tx.enrollment.update({
            where: { id: existing.id },
            data: { status: 'ACTIVE', enrolledAt: new Date() },
            select: ENROLLMENT_SELECT,
          })
        : await tx.enrollment.create({
            data: {
              userId: target.id,
              courseId: course.id,
              status: 'ACTIVE',
              pricePaid: 0,
            },
            select: ENROLLMENT_SELECT,
          });

      await tx.auditLog.create({
        data: {
          userId: admin.id,
          action: 'ADMIN_ADD_COURSE_STUDENT',
          entity: 'Enrollment',
          entityId: String(enrollment.id),
          ip,
          metadata: {
            courseId: course.id,
            courseTitle: course.title,
            studentId: target.id,
            studentEmail: target.email,
            reactivated: Boolean(existing),
          },
        },
      });

      return enrollment;
    });

    return { ...saved, pricePaid: Number(saved.pricePaid) };
  }

  async remove(admin: AuthUser, enrollmentId: number, ip?: string) {
    const existing = await this.prisma.enrollment.findFirst({
      where: { id: enrollmentId, courseId: { not: null } },
      select: {
        id: true,
        status: true,
        courseId: true,
        userId: true,
        course: { select: { title: true } },
        user: { select: { email: true } },
      },
    });
    if (!existing) {
      throw new NotFoundException('Không tìm thấy học viên trong khóa học');
    }
    if (existing.status === 'CANCELLED') {
      throw new BadRequestException('Học viên đã được gỡ khỏi khóa học này');
    }

    await this.prisma.$transaction([
      this.prisma.enrollment.update({
        where: { id: enrollmentId },
        data: { status: 'CANCELLED' },
      }),
      this.prisma.auditLog.create({
        data: {
          userId: admin.id,
          action: 'ADMIN_REMOVE_COURSE_STUDENT',
          entity: 'Enrollment',
          entityId: String(enrollmentId),
          ip,
          metadata: {
            courseId: existing.courseId,
            courseTitle: existing.course?.title ?? null,
            studentId: existing.userId,
            studentEmail: existing.user.email,
            previousStatus: existing.status,
          },
        },
      }),
    ]);

    return {
      message: 'Đã gỡ học viên khỏi khóa học',
      enrollmentId,
      status: 'CANCELLED',
    };
  }
}
