import { BadRequestException, ConflictException } from '@nestjs/common';
import { InstructorChaptersService } from './instructor-chapters.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('InstructorChaptersService', () => {
  const user = { id: 2, email: 'i@x.com', role: 'INSTRUCTOR' };

  function setup() {
    const prisma = createPrismaMock();
    const ownership = {
      assertOwnsCourse: vi.fn().mockResolvedValue(undefined),
      assertOwnsChapter: vi.fn().mockResolvedValue({ courseId: 10 }),
    };
    const service = new InstructorChaptersService(prisma as any, ownership as any);
    return { prisma, ownership, service };
  }

  it('list and create append position (max ?? 0) + 1 with default DRAFT status', async () => {
    const { prisma, ownership, service } = setup();
    prisma.chapter.findMany.mockResolvedValue([]);
    await service.list(user, 10);
    expect(ownership.assertOwnsCourse).toHaveBeenCalledWith(user, 10);

    prisma.chapter.aggregate.mockResolvedValue({ _max: { position: null } });
    prisma.chapter.create.mockResolvedValue({ id: 1, position: 1, status: 'DRAFT' });
    await service.create(user, 10, { title: 'Ch1' });
    expect(prisma.chapter.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ courseId: 10, title: 'Ch1', position: 1, status: 'DRAFT' }),
      }),
    );
  });

  it('getOne returns chapter with computed stats', async () => {
    const { prisma, service } = setup();
    prisma.chapter.findUniqueOrThrow.mockResolvedValue({
      id: 1,
      lessons: [
        { id: 1, status: 'PUBLISHED', durationMin: 10 },
        { id: 2, status: 'DRAFT', durationMin: 5 },
      ],
      quizzes: [],
    });

    const res = await service.getOne(user, 1);
    expect(res.stats).toEqual({ totalLessons: 2, publishedLessons: 1, totalMinutes: 15 });
  });

  it('reorder rejects duplicates and foreign chapter IDs, updates in transaction', async () => {
    const { prisma, service } = setup();

    await expect(
      service.reorder(user, 10, {
        items: [
          { id: 1, position: 1 },
          { id: 1, position: 2 },
        ],
      }),
    ).rejects.toThrow(BadRequestException);

    prisma.chapter.count.mockResolvedValueOnce(1);
    await expect(
      service.reorder(user, 10, {
        items: [
          { id: 1, position: 1 },
          { id: 2, position: 2 },
        ],
      }),
    ).rejects.toThrow(BadRequestException);

    prisma.chapter.count.mockResolvedValueOnce(2);
    prisma.chapter.update.mockResolvedValue({});
    prisma.chapter.findMany.mockResolvedValue([]);
    await service.reorder(user, 10, {
      items: [
        { id: 1, position: 2 },
        { id: 2, position: 1 },
      ],
    });
    expect(prisma.chapter.update).toHaveBeenCalledTimes(2);
  });

  it('remove deletes DRAFT directly, blocks PUBLISHED with activity, allows PUBLISHED without activity', async () => {
    const { prisma, service } = setup();

    prisma.chapter.findUniqueOrThrow.mockResolvedValueOnce({ status: 'DRAFT' });
    prisma.chapter.delete.mockResolvedValue({});
    await service.remove(user, 1);
    expect(prisma.lessonProgress.count).not.toHaveBeenCalled();

    prisma.chapter.findUniqueOrThrow.mockResolvedValueOnce({ status: 'PUBLISHED' });
    prisma.lessonProgress.count.mockResolvedValueOnce(1);
    prisma.quizAttempt.count.mockResolvedValueOnce(0);
    await expect(service.remove(user, 2)).rejects.toThrow(ConflictException);

    prisma.chapter.findUniqueOrThrow.mockResolvedValueOnce({ status: 'PUBLISHED' });
    prisma.lessonProgress.count.mockResolvedValueOnce(0);
    prisma.quizAttempt.count.mockResolvedValueOnce(0);
    await service.remove(user, 3);
    expect(prisma.chapter.delete).toHaveBeenCalledTimes(2);
  });
});
