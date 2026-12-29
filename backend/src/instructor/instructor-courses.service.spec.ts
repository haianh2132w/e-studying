import { BadRequestException, NotFoundException } from '@nestjs/common';
import { InstructorCoursesService } from './instructor-courses.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('InstructorCoursesService', () => {
  const admin = { id: 1, email: 'a@x.com', role: 'ADMIN' };
  const instructor = { id: 2, email: 'i@x.com', role: 'INSTRUCTOR' };

  function setup() {
    const prisma = createPrismaMock();
    const ownership = { assertOwnsCourse: vi.fn().mockResolvedValue(undefined) };
    const service = new InstructorCoursesService(prisma as any, ownership as any);
    return { prisma, ownership, service };
  }

  describe('listMine', () => {
    it('filters by instructorId for INSTRUCTOR, skips student queries when empty', async () => {
      const { prisma, service } = setup();
      prisma.course.findMany.mockResolvedValue([]);
      prisma.course.count.mockResolvedValue(0);

      const res = await service.listMine(instructor, { page: 1, limit: 10 });

      expect(prisma.course.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { instructorId: 2 } }),
      );
      expect(prisma.enrollment.findMany).not.toHaveBeenCalled();
      expect(res.items).toEqual([]);
    });

    it('lets ADMIN see all courses, deduplicates active students, and computes video stats', async () => {
      const { prisma, service } = setup();
      prisma.course.findMany.mockResolvedValue([
        {
          id: 10,
          title: 'Course 1',
          chapters: [
            {
              id: 100,
              title: 'Ch1',
              status: 'PUBLISHED',
              _count: { lessons: 3 },
              lessons: [
                { id: 1, type: 'VIDEO', resourceUrl: 'https://v.mp4', fileName: null },
                { id: 2, type: 'DOCUMENT', resourceUrl: null, fileName: 'demo.mp4' },
                { id: 3, type: 'VIDEO', resourceUrl: '   ', fileName: 'notes.pdf' },
              ],
            },
          ],
          _count: { chapters: 1 },
        },
      ]);
      prisma.course.count.mockResolvedValue(1);
      prisma.enrollment.findMany.mockResolvedValue([
        { courseId: 10, userId: 5 },
        { courseId: 10, userId: 6 },
      ]);
      prisma.classCourse.findMany.mockResolvedValue([
        { courseId: 10, class: { students: [{ userId: 6 }, { userId: 7 }] } },
      ]);

      const res = await service.listMine(admin, { page: 1, limit: 10 });

      expect(prisma.course.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: {} }));
      expect(res.items[0].activeEnrollments).toBe(3);
      expect(res.items[0].videosCount).toBe(2);
      expect(res.items[0].missingVideosCount).toBe(1);
    });
  });

  describe('create', () => {
    it('throws NotFoundException on invalid category and BadRequestException when salePrice > price', async () => {
      const { prisma, service } = setup();

      prisma.setting.findFirst.mockResolvedValueOnce(null);
      await expect(
        service.create(instructor, { title: 'T', categoryId: 9, price: 100 }),
      ).rejects.toThrow(NotFoundException);

      prisma.setting.findFirst.mockResolvedValueOnce({ id: 9 });
      await expect(
        service.create(instructor, { title: 'T', categoryId: 9, price: 100, salePrice: 101 }),
      ).rejects.toThrow(BadRequestException);
    });

    it('allows salePrice === price and creates course', async () => {
      const { prisma, service } = setup();
      prisma.setting.findFirst.mockResolvedValue({ id: 9 });
      prisma.course.create.mockResolvedValue({ id: 50 });

      await service.create(instructor, { title: 'T', categoryId: 9, price: 100, salePrice: 100 });

      expect(prisma.course.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            instructorId: 2,
            durationHours: 0,
            salePrice: 100,
          }),
        }),
      );
    });
  });

  describe('students', () => {
    it('checks ownership, computes DIRECT vs CLASS source, and handles 0 lessons', async () => {
      const { prisma, ownership, service } = setup();
      prisma.user.findMany.mockResolvedValue([
        { id: 1, fullName: 'A', enrollments: [{ id: 1 }] },
        { id: 2, fullName: 'B', enrollments: [] },
      ]);
      prisma.user.count.mockResolvedValue(2);
      prisma.lesson.count.mockResolvedValue(0);
      prisma.lessonProgress.groupBy.mockResolvedValue([]);

      const res = await service.students(instructor, 10, { page: 1, limit: 10 });

      expect(ownership.assertOwnsCourse).toHaveBeenCalledWith(instructor, 10);
      expect(res.items[0].source).toBe('DIRECT');
      expect(res.items[0].percent).toBe(0);
      expect(res.items[1].source).toBe('CLASS');
    });

    it('skips progress groupBy when no students and calculates rounded percent when lessons > 0', async () => {
      const { prisma, service } = setup();

      prisma.user.findMany.mockResolvedValueOnce([]);
      prisma.user.count.mockResolvedValueOnce(0);
      prisma.lesson.count.mockResolvedValueOnce(5);
      await service.students(instructor, 10, { page: 1, limit: 10 });
      expect(prisma.lessonProgress.groupBy).not.toHaveBeenCalled();

      prisma.user.findMany.mockResolvedValueOnce([{ id: 1, fullName: 'A', enrollments: [{ id: 1 }] }]);
      prisma.user.count.mockResolvedValueOnce(1);
      prisma.lesson.count.mockResolvedValueOnce(3);
      prisma.lessonProgress.groupBy.mockResolvedValueOnce([{ userId: 1, _count: { _all: 2 } }]);
      const res = await service.students(instructor, 10, { page: 1, limit: 10 });
      expect(res.items[0].percent).toBe(67);
    });
  });
});
