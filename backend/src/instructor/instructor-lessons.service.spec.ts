import { BadRequestException, ConflictException } from '@nestjs/common';
import { InstructorLessonsService } from './instructor-lessons.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('InstructorLessonsService', () => {
  const user = { id: 2, email: 'i@x.com', role: 'INSTRUCTOR' };

  function setup() {
    const prisma = createPrismaMock();
    const ownership = {
      assertOwnsChapter: vi.fn().mockResolvedValue({ courseId: 10 }),
      assertOwnsLesson: vi.fn().mockResolvedValue({ chapterId: 5, courseId: 10 }),
    };
    const service = new InstructorLessonsService(prisma as any, ownership as any);
    return { prisma, ownership, service };
  }

  it('create validates LINK requires resourceUrl and VIDEO/DOCUMENT requires url or content', async () => {
    const { service } = setup();

    await expect(service.create(user, 5, { title: 'L', type: 'LINK' })).rejects.toThrow(
      BadRequestException,
    );
    await expect(
      service.create(user, 5, { title: 'L', type: 'VIDEO', content: '<script>x</script>' }),
    ).rejects.toThrow(BadRequestException);
    await expect(service.create(user, 5, { title: 'L', type: 'DOCUMENT' })).rejects.toThrow(
      BadRequestException,
    );
  });

  it('create sanitizes HTML content and appends position', async () => {
    const { prisma, service } = setup();
    prisma.lesson.aggregate.mockResolvedValue({ _max: { position: 3 } });
    prisma.lesson.create.mockResolvedValue({ id: 9 });

    await service.create(user, 5, {
      title: 'Doc',
      type: 'DOCUMENT',
      content: '<p>Hi</p><script>bad()</script>',
    });

    expect(prisma.lesson.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          chapterId: 5,
          position: 4,
          content: '<p>Hi</p>',
          status: 'DRAFT',
        }),
      }),
    );
  });

  it('update merges existing fields and treats fileKey as satisfying content requirement', async () => {
    const { prisma, service } = setup();
    prisma.lesson.findUniqueOrThrow.mockResolvedValue({
      type: 'DOCUMENT',
      content: null,
      resourceUrl: null,
      fileKey: 'abc.pdf',
    });
    prisma.lesson.update.mockResolvedValue({ id: 1 });

    await service.update(user, 1, { title: 'Renamed' });
    expect(prisma.lesson.update).toHaveBeenCalled();

    prisma.lesson.findUniqueOrThrow.mockResolvedValueOnce({
      type: 'DOCUMENT',
      content: null,
      resourceUrl: null,
      fileKey: null,
    });
    await expect(service.update(user, 1, { type: 'LINK' })).rejects.toThrow(BadRequestException);
  });

  it('reorder rejects duplicate/foreign IDs and updates in transaction', async () => {
    const { prisma, service } = setup();

    await expect(
      service.reorder(user, 5, {
        items: [
          { id: 1, position: 1 },
          { id: 1, position: 2 },
        ],
      }),
    ).rejects.toThrow(BadRequestException);

    prisma.lesson.count.mockResolvedValueOnce(1);
    await expect(
      service.reorder(user, 5, {
        items: [
          { id: 1, position: 1 },
          { id: 2, position: 2 },
        ],
      }),
    ).rejects.toThrow(BadRequestException);

    prisma.lesson.count.mockResolvedValueOnce(2);
    prisma.lesson.update.mockResolvedValue({});
    prisma.lesson.findMany.mockResolvedValue([{ id: 2 }, { id: 1 }]);
    const res = await service.reorder(user, 5, {
      items: [
        { id: 2, position: 1 },
        { id: 1, position: 2 },
      ],
    });
    expect(res).toEqual({ chapterId: 5, lessons: [{ id: 2 }, { id: 1 }] });
  });

  it('remove checks lessonProgress only when PUBLISHED', async () => {
    const { prisma, service } = setup();

    prisma.lesson.findUniqueOrThrow.mockResolvedValueOnce({ status: 'DRAFT' });
    prisma.lesson.delete.mockResolvedValue({});
    await service.remove(user, 1);
    expect(prisma.lessonProgress.count).not.toHaveBeenCalled();

    prisma.lesson.findUniqueOrThrow.mockResolvedValueOnce({ status: 'PUBLISHED' });
    prisma.lessonProgress.count.mockResolvedValueOnce(2);
    await expect(service.remove(user, 2)).rejects.toThrow(ConflictException);

    prisma.lesson.findUniqueOrThrow.mockResolvedValueOnce({ status: 'PUBLISHED' });
    prisma.lessonProgress.count.mockResolvedValueOnce(0);
    await service.remove(user, 3);
    expect(prisma.lesson.delete).toHaveBeenCalledTimes(2);
  });
});
