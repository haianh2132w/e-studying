import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AdminCourseStudentsService } from './admin-course-students.service.js';
import { createPrismaMock } from '../../../test/helpers/mock-prisma.js';

describe('AdminCourseStudentsService', () => {
  const admin = { id: 1, email: 'admin@x.com', role: 'ADMIN' };

  function setup() {
    const prisma = createPrismaMock();
    const service = new AdminCourseStudentsService(prisma as any);
    return { prisma, service };
  }

  describe('list', () => {
    it('defaults status to ACTIVE, skips lesson queries when empty, and returns summary', async () => {
      const { prisma, service } = setup();
      prisma.enrollment.findMany.mockResolvedValue([]);
      prisma.enrollment.count.mockResolvedValueOnce(0).mockResolvedValueOnce(4);
      prisma.enrollment.groupBy
        .mockResolvedValueOnce([{ userId: 10 }, { userId: 11 }, { userId: 12 }])
        .mockResolvedValueOnce([{ courseId: 5 }, { courseId: 6 }]);

      const res = await service.list({ page: 1, limit: 12 });

      expect(prisma.enrollment.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { courseId: { not: null }, status: 'ACTIVE' },
          skip: 0,
          take: 12,
        }),
      );
      expect(prisma.lesson.findMany).not.toHaveBeenCalled();
      expect(prisma.lessonProgress.findMany).not.toHaveBeenCalled();
      expect(res).toEqual({
        items: [],
        total: 0,
        page: 1,
        limit: 12,
        totalPages: 0,
        summary: {
          totalActiveEnrollments: 4,
          uniqueStudents: 3,
          coursesWithStudents: 2,
        },
      });
    });

    it('applies ALL status, courseId, and trimmed keyword OR filter', async () => {
      const { prisma, service } = setup();
      prisma.enrollment.findMany.mockResolvedValue([]);
      prisma.enrollment.count.mockResolvedValueOnce(0).mockResolvedValueOnce(0);
      prisma.enrollment.groupBy.mockResolvedValueOnce([]).mockResolvedValueOnce([]);

      await service.list({ page: 2, limit: 5, courseId: 9, status: 'ALL', q: '  alice  ' });

      expect(prisma.enrollment.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            courseId: 9,
            OR: [
              { user: { fullName: { contains: 'alice' } } },
              { user: { email: { contains: 'alice' } } },
              { user: { username: { contains: 'alice' } } },
              { course: { title: { contains: 'alice' } } },
            ],
          },
          skip: 5,
          take: 5,
        }),
      );
    });

    it('filters by specific status (e.g. CANCELLED) and computes progress percent and numeric pricePaid', async () => {
      const { prisma, service } = setup();
      prisma.enrollment.findMany.mockResolvedValue([
        { id: 1, userId: 10, courseId: 5, status: 'CANCELLED', pricePaid: new Prisma.Decimal(499000) },
        { id: 2, userId: 11, courseId: 6, status: 'CANCELLED', pricePaid: new Prisma.Decimal(0) },
      ]);
      prisma.enrollment.count.mockResolvedValueOnce(2).mockResolvedValueOnce(7);
      prisma.enrollment.groupBy
        .mockResolvedValueOnce([{ userId: 10 }, { userId: 11 }])
        .mockResolvedValueOnce([{ courseId: 5 }]);
      prisma.lesson.findMany.mockResolvedValue([
        { id: 101, chapter: { courseId: 5 } },
        { id: 102, chapter: { courseId: 5 } },
        { id: 103, chapter: { courseId: 5 } },
      ]);
      prisma.lessonProgress.findMany.mockResolvedValue([
        { userId: 10, lesson: { chapter: { courseId: 5 } } },
        { userId: 10, lesson: { chapter: { courseId: 5 } } },
      ]);

      const res = await service.list({ page: 1, limit: 12, status: 'CANCELLED' });

      expect(prisma.enrollment.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { courseId: { not: null }, status: 'CANCELLED' },
        }),
      );
      expect(res.items[0]).toMatchObject({
        id: 1,
        pricePaid: 499000,
        completedLessons: 2,
        totalLessons: 3,
        percent: 67,
      });
      expect(res.items[1]).toMatchObject({
        id: 2,
        pricePaid: 0,
        completedLessons: 0,
        totalLessons: 0,
        percent: 0,
      });
      expect(res.totalPages).toBe(1);
    });
  });

  describe('add', () => {
    it('throws BadRequestException when both userId and emailOrUsername are missing or blank', async () => {
      const { service } = setup();

      await expect(service.add(admin, { courseId: 5 })).rejects.toThrow(BadRequestException);
      await expect(service.add(admin, { courseId: 5, emailOrUsername: '   ' })).rejects.toThrow(
        BadRequestException,
      );
    });

    it('throws NotFoundException when course does not exist', async () => {
      const { prisma, service } = setup();
      prisma.course.findUnique.mockResolvedValue(null);

      await expect(service.add(admin, { courseId: 99, userId: 10 })).rejects.toThrow(
        NotFoundException,
      );
    });

    it('throws BadRequestException when active STUDENT is not found by userId or emailOrUsername', async () => {
      const { prisma, service } = setup();
      prisma.course.findUnique.mockResolvedValue({ id: 5, title: 'NestJS' });
      prisma.user.findFirst.mockResolvedValueOnce(null).mockResolvedValueOnce(null);

      await expect(service.add(admin, { courseId: 5, userId: 10 })).rejects.toThrow(
        BadRequestException,
      );
      await expect(
        service.add(admin, { courseId: 5, emailOrUsername: '  Alice@X.COM ' }),
      ).rejects.toThrow(BadRequestException);
      expect(prisma.user.findFirst).toHaveBeenLastCalledWith({
        where: {
          isActive: true,
          role: { name: 'STUDENT' },
          OR: [{ email: 'alice@x.com' }, { username: 'Alice@X.COM' }],
        },
        select: { id: true, fullName: true, email: true },
      });
    });

    it('throws ConflictException when student is already ACTIVE in the course', async () => {
      const { prisma, service } = setup();
      prisma.course.findUnique.mockResolvedValue({ id: 5, title: 'NestJS' });
      prisma.user.findFirst.mockResolvedValue({ id: 10, fullName: 'Alice', email: 'alice@x.com' });
      prisma.enrollment.findFirst.mockResolvedValue({ id: 20, status: 'ACTIVE' });

      await expect(service.add(admin, { courseId: 5, userId: 10 })).rejects.toThrow(
        ConflictException,
      );
    });

    it('creates a new ACTIVE enrollment with pricePaid 0 and logs ADMIN_ADD_COURSE_STUDENT (reactivated: false)', async () => {
      const { prisma, service } = setup();
      prisma.course.findUnique.mockResolvedValue({ id: 5, title: 'NestJS' });
      prisma.user.findFirst.mockResolvedValue({ id: 10, fullName: 'Alice', email: 'alice@x.com' });
      prisma.enrollment.findFirst.mockResolvedValue(null);
      prisma.enrollment.create.mockResolvedValue({
        id: 50,
        status: 'ACTIVE',
        pricePaid: new Prisma.Decimal(0),
      });
      prisma.auditLog.create.mockResolvedValue({});

      const res = await service.add(admin, { courseId: 5, userId: 10 }, '127.0.0.1');

      expect(res).toEqual({ id: 50, status: 'ACTIVE', pricePaid: 0 });
      expect(prisma.enrollment.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: { userId: 10, courseId: 5, status: 'ACTIVE', pricePaid: 0 },
        }),
      );
      expect(prisma.auditLog.create).toHaveBeenCalledWith({
        data: {
          userId: 1,
          action: 'ADMIN_ADD_COURSE_STUDENT',
          entity: 'Enrollment',
          entityId: '50',
          ip: '127.0.0.1',
          metadata: {
            courseId: 5,
            courseTitle: 'NestJS',
            studentId: 10,
            studentEmail: 'alice@x.com',
            reactivated: false,
          },
        },
      });
    });

    it('reactivates existing non-ACTIVE enrollment via emailOrUsername and logs reactivated: true', async () => {
      const { prisma, service } = setup();
      prisma.course.findUnique.mockResolvedValue({ id: 5, title: 'NestJS' });
      prisma.user.findFirst.mockResolvedValue({ id: 10, fullName: 'Alice', email: 'alice@x.com' });
      prisma.enrollment.findFirst.mockResolvedValue({ id: 20, status: 'CANCELLED' });
      prisma.enrollment.update.mockResolvedValue({
        id: 20,
        status: 'ACTIVE',
        pricePaid: new Prisma.Decimal(250000),
      });
      prisma.auditLog.create.mockResolvedValue({});

      const res = await service.add(
        admin,
        { courseId: 5, emailOrUsername: '  ALICE@x.com ' },
        '10.0.0.5',
      );

      expect(res).toEqual({ id: 20, status: 'ACTIVE', pricePaid: 250000 });
      expect(prisma.enrollment.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 20 },
          data: { status: 'ACTIVE', enrolledAt: expect.any(Date) },
        }),
      );
      expect(prisma.auditLog.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            action: 'ADMIN_ADD_COURSE_STUDENT',
            entityId: '20',
            metadata: expect.objectContaining({ reactivated: true }),
          }),
        }),
      );
    });
  });

  describe('remove', () => {
    it('throws NotFoundException when enrollment does not exist', async () => {
      const { prisma, service } = setup();
      prisma.enrollment.findFirst.mockResolvedValue(null);

      await expect(service.remove(admin, 99)).rejects.toThrow(NotFoundException);
    });

    it('throws BadRequestException when enrollment is already CANCELLED', async () => {
      const { prisma, service } = setup();
      prisma.enrollment.findFirst.mockResolvedValue({
        id: 20,
        status: 'CANCELLED',
        courseId: 5,
        userId: 10,
        course: { title: 'NestJS' },
        user: { email: 'alice@x.com' },
      });

      await expect(service.remove(admin, 20)).rejects.toThrow(BadRequestException);
    });

    it('cancels enrollment and writes ADMIN_REMOVE_COURSE_STUDENT audit log in transaction', async () => {
      const { prisma, service } = setup();
      prisma.enrollment.findFirst.mockResolvedValue({
        id: 20,
        status: 'ACTIVE',
        courseId: 5,
        userId: 10,
        course: { title: 'NestJS' },
        user: { email: 'alice@x.com' },
      });
      prisma.enrollment.update.mockResolvedValue({ id: 20, status: 'CANCELLED' });
      prisma.auditLog.create.mockResolvedValue({});

      const res = await service.remove(admin, 20, '192.168.1.1');

      expect(res).toEqual({
        message: 'Đã gỡ học viên khỏi khóa học',
        enrollmentId: 20,
        status: 'CANCELLED',
      });
      expect(prisma.enrollment.update).toHaveBeenCalledWith({
        where: { id: 20 },
        data: { status: 'CANCELLED' },
      });
      expect(prisma.auditLog.create).toHaveBeenCalledWith({
        data: {
          userId: 1,
          action: 'ADMIN_REMOVE_COURSE_STUDENT',
          entity: 'Enrollment',
          entityId: '20',
          ip: '192.168.1.1',
          metadata: {
            courseId: 5,
            courseTitle: 'NestJS',
            studentId: 10,
            studentEmail: 'alice@x.com',
            previousStatus: 'ACTIVE',
          },
        },
      });
    });
  });
});
