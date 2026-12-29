import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { ProgressService } from './progress.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('ProgressService', () => {
  const student = { id: 3, email: 's@x.com', role: 'STUDENT' };

  it('complete throws NotFoundException / ForbiddenException when invalid', async () => {
    const prisma = createPrismaMock();
    const access = { canAccessCourse: vi.fn().mockResolvedValue(false) };
    const service = new ProgressService(prisma as any, access as any);

    prisma.lesson.findFirst.mockResolvedValueOnce(null);
    await expect(service.complete(1, student)).rejects.toThrow(NotFoundException);

    prisma.lesson.findFirst.mockResolvedValueOnce({ id: 1, chapter: { courseId: 9 } });
    await expect(service.complete(1, student)).rejects.toThrow(ForbiddenException);
  });

  it('complete upserts progress and returns updated course progress', async () => {
    const prisma = createPrismaMock();
    const access = { canAccessCourse: vi.fn().mockResolvedValue(true) };
    prisma.lesson.findFirst.mockResolvedValue({ id: 1, chapter: { courseId: 9 } });
    prisma.lessonProgress.upsert.mockResolvedValue({});
    prisma.course.findFirst.mockResolvedValue({ id: 9 });
    prisma.lesson.count.mockResolvedValue(4);
    prisma.lessonProgress.findMany.mockResolvedValue([{ lessonId: 1 }, { lessonId: 2 }]);

    const res = await new ProgressService(prisma as any, access as any).complete(1, student);

    expect(prisma.lessonProgress.upsert).toHaveBeenCalled();
    expect(res).toEqual({
      courseId: 9,
      totalLessons: 4,
      completedLessons: 2,
      completedLessonIds: [1, 2],
      percent: 50,
    });
  });

  it('getCourseProgress returns percent 0 when totalLessons is 0', async () => {
    const prisma = createPrismaMock();
    const access = { canAccessCourse: vi.fn().mockResolvedValue(true) };
    prisma.course.findFirst.mockResolvedValue({ id: 9 });
    prisma.lesson.count.mockResolvedValue(0);
    prisma.lessonProgress.findMany.mockResolvedValue([]);

    const res = await new ProgressService(prisma as any, access as any).getCourseProgress(9, student);
    expect(res.percent).toBe(0);
  });
});
