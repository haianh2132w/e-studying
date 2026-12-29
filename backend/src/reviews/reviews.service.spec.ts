import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { ReviewsService } from './reviews.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('ReviewsService', () => {
  const student = { id: 3, email: 's@x.com', role: 'STUDENT' };
  const instructor = { id: 9, email: 'i@x.com', role: 'INSTRUCTOR' };

  function setup() {
    const prisma = createPrismaMock();
    const access = { canAccessCourse: vi.fn().mockResolvedValue(true) };
    const service = new ReviewsService(prisma as any, access as any);
    return { prisma, access, service };
  }

  it('getSummary computes rounded averageRating and 1..5 distribution', async () => {
    const { prisma, service } = setup();
    prisma.courseReview.groupBy.mockResolvedValueOnce([]);
    await expect(service.getSummary(1)).resolves.toEqual({
      averageRating: 0,
      totalReviews: 0,
      distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    });

    prisma.courseReview.groupBy.mockResolvedValueOnce([
      { rating: 5, _count: { _all: 2 } },
      { rating: 4, _count: { _all: 1 } },
    ]);
    await expect(service.getSummary(1)).resolves.toEqual({
      averageRating: 4.7,
      totalReviews: 3,
      distribution: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 2 },
    });
  });

  it('listByCourse checks active course, sets totalPages >= 1, and gates canReview to STUDENT', async () => {
    const { prisma, access, service } = setup();
    prisma.course.findFirst.mockResolvedValueOnce(null);
    await expect(service.listByCourse(1, { page: 1, limit: 10 }, student)).rejects.toThrow(
      NotFoundException,
    );

    prisma.course.findFirst.mockResolvedValue({ id: 1 });
    prisma.courseReview.findMany.mockResolvedValue([]);
    prisma.courseReview.count.mockResolvedValue(0);
    prisma.courseReview.groupBy.mockResolvedValue([]);
    prisma.courseReview.findUnique.mockResolvedValue(null);

    const stuRes = await service.listByCourse(1, { page: 1, limit: 10 }, student);
    expect(stuRes.totalPages).toBe(1);
    expect(stuRes.canReview).toBe(true);

    const instRes = await service.listByCourse(1, { page: 1, limit: 10 }, instructor);
    expect(instRes.canReview).toBe(false);
    expect(access.canAccessCourse).toHaveBeenCalledTimes(1);
  });

  it('upsert rejects non-STUDENT, no access, and empty/HTML-only comment', async () => {
    const { prisma, access, service } = setup();
    prisma.course.findFirst.mockResolvedValue({ id: 1 });

    await expect(service.upsert(instructor, 1, { rating: 5, comment: 'ok' })).rejects.toThrow(
      ForbiddenException,
    );

    access.canAccessCourse.mockResolvedValueOnce(false);
    await expect(service.upsert(student, 1, { rating: 5, comment: 'ok' })).rejects.toThrow(
      ForbiddenException,
    );

    await expect(service.upsert(student, 1, { rating: 5, comment: '<script>x</script>' })).rejects.toThrow(
      BadRequestException,
    );
  });

  it('upsert sanitizes comment and returns review + summary', async () => {
    const { prisma, service } = setup();
    prisma.course.findFirst.mockResolvedValue({ id: 1 });
    prisma.courseReview.upsert.mockResolvedValue({ id: 11, rating: 5, comment: 'Great!' });
    prisma.courseReview.groupBy.mockResolvedValue([{ rating: 5, _count: { _all: 1 } }]);

    const res = await service.upsert(student, 1, { rating: 5, comment: ' <b>Great!</b> ' });

    expect(prisma.courseReview.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: { courseId: 1, userId: 3, rating: 5, comment: 'Great!' },
        update: { rating: 5, comment: 'Great!' },
      }),
    );
    expect(res.summary.averageRating).toBe(5);
  });

  it('removeMine throws NotFoundException when nothing deleted and returns summary otherwise', async () => {
    const { prisma, service } = setup();
    prisma.course.findFirst.mockResolvedValue({ id: 1 });

    prisma.courseReview.deleteMany.mockResolvedValueOnce({ count: 0 });
    await expect(service.removeMine(student, 1)).rejects.toThrow(NotFoundException);

    prisma.courseReview.deleteMany.mockResolvedValueOnce({ count: 1 });
    prisma.courseReview.groupBy.mockResolvedValue([]);
    const res = await service.removeMine(student, 1);
    expect(res.deleted).toBe(true);
  });
});
