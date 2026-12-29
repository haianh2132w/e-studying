import { NotFoundException } from '@nestjs/common';
import { ClassesService } from './classes.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('ClassesService', () => {
  it('lists active classes with filters, flattened courses, and pagination', async () => {
    const prisma = createPrismaMock();
    prisma.class.findMany.mockResolvedValue([
      { id: 1, title: 'NodeJS K1', courses: [{ course: { id: 10, title: 'JS' } }] },
    ]);
    prisma.class.count.mockResolvedValue(5);

    const service = new ClassesService(prisma as any);
    const res = await service.list({ q: 'Node', categoryId: 2, instructorId: 3, page: 2, limit: 2 });

    expect(res).toEqual({
      items: [{ id: 1, title: 'NodeJS K1', courses: [{ id: 10, title: 'JS' }] }],
      total: 5,
      page: 2,
      limit: 2,
      totalPages: 3,
    });
    expect(prisma.class.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { isActive: true, title: { contains: 'Node' }, categoryId: 2, instructorId: 3 },
        skip: 2,
        take: 2,
      }),
    );
  });

  it('getById throws NotFoundException when missing or inactive', async () => {
    const prisma = createPrismaMock();
    prisma.class.findFirst.mockResolvedValue(null);
    await expect(new ClassesService(prisma as any).getById(99)).rejects.toThrow(NotFoundException);
  });

  it('getById flattens courses and exposes studentCount without _count', async () => {
    const prisma = createPrismaMock();
    prisma.class.findFirst.mockResolvedValue({
      id: 1,
      title: 'React K2',
      courses: [{ course: { id: 5, title: 'React' } }],
      syllabus: [],
      _count: { students: 12 },
    });

    const res = await new ClassesService(prisma as any).getById(1);

    expect(res).toEqual({
      id: 1,
      title: 'React K2',
      courses: [{ id: 5, title: 'React' }],
      syllabus: [],
      studentCount: 12,
    });
    expect('_count' in res).toBe(false);
  });
});
