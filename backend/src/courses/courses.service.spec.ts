import { NotFoundException } from '@nestjs/common';
import { CoursesService } from './courses.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('CoursesService', () => {
  it('lists courses with filters including minPrice 0 and merges rounded ratings', async () => {
    const prisma = createPrismaMock();
    prisma.course.findMany.mockResolvedValue([
      { id: 1, title: 'C1' },
      { id: 2, title: 'C2' },
    ]);
    prisma.course.count.mockResolvedValue(2);
    prisma.courseReview.groupBy.mockResolvedValue([
      { courseId: 1, _avg: { rating: 4.666 }, _count: { _all: 3 } },
    ]);

    const service = new CoursesService(prisma as any);
    const res = await service.list({
      q: 'C',
      categoryId: 1,
      instructorId: 2,
      minPrice: 0,
      maxPrice: 500000,
      page: 1,
      limit: 10,
    });

    expect(prisma.course.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          isActive: true,
          title: { contains: 'C' },
          categoryId: 1,
          instructorId: 2,
          price: { gte: 0, lte: 500000 },
        },
      }),
    );
    expect(res.items).toEqual([
      { id: 1, title: 'C1', averageRating: 4.7, reviewCount: 3 },
      { id: 2, title: 'C2', averageRating: 0, reviewCount: 0 },
    ]);
    expect(res.totalPages).toBe(1);
  });

  it('skips courseReview.groupBy when list is empty', async () => {
    const prisma = createPrismaMock();
    prisma.course.findMany.mockResolvedValue([]);
    prisma.course.count.mockResolvedValue(0);

    const res = await new CoursesService(prisma as any).list({ page: 1, limit: 10 });

    expect(res.items).toEqual([]);
    expect(prisma.courseReview.groupBy).not.toHaveBeenCalled();
  });

  it('getById throws NotFoundException when course is missing', async () => {
    const prisma = createPrismaMock();
    prisma.course.findFirst.mockResolvedValue(null);
    await expect(new CoursesService(prisma as any).getById(404)).rejects.toThrow(NotFoundException);
  });

  it('getById computes totalLessons, totalMinutes, averageRating, and reviewCount', async () => {
    const prisma = createPrismaMock();
    prisma.course.findFirst.mockResolvedValue({
      id: 1,
      title: 'NestJS',
      chapters: [
        { id: 10, lessons: [{ id: 1, durationMin: 15 }, { id: 2, durationMin: 20 }], quizzes: [] },
        { id: 11, lessons: [{ id: 3, durationMin: 5 }], quizzes: [] },
      ],
    });
    prisma.courseReview.aggregate.mockResolvedValue({
      _avg: { rating: 4.35 },
      _count: { _all: 4 },
    });

    const res = await new CoursesService(prisma as any).getById(1);

    expect(res.totalLessons).toBe(3);
    expect(res.totalMinutes).toBe(40);
    expect(res.averageRating).toBe(4.4);
    expect(res.reviewCount).toBe(4);
  });
});
