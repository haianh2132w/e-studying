import { NotFoundException } from '@nestjs/common';
import { PostsService } from './posts.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('PostsService', () => {
  it('lists published posts with filters and pagination', async () => {
    const prisma = createPrismaMock();
    prisma.post.findMany.mockResolvedValue([{ id: 1, title: 'Hello' }]);
    prisma.post.count.mockResolvedValue(1);

    const res = await new PostsService(prisma as any).list({
      q: 'Hello',
      categoryId: 2,
      page: 1,
      limit: 10,
    });

    expect(res).toEqual({
      items: [{ id: 1, title: 'Hello' }],
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
    });
    expect(prisma.post.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { status: 'PUBLISHED', title: { contains: 'Hello' }, categoryId: 2 },
      }),
    );
  });

  it('getById throws NotFoundException when missing or draft', async () => {
    const prisma = createPrismaMock();
    prisma.post.findFirst.mockResolvedValue(null);
    await expect(new PostsService(prisma as any).getById(5)).rejects.toThrow(NotFoundException);
  });

  it('getById queries related posts with and without category', async () => {
    const prisma = createPrismaMock();
    const service = new PostsService(prisma as any);

    prisma.post.findFirst.mockResolvedValueOnce({ id: 1, category: { id: 3, name: 'BE' } });
    prisma.post.findMany.mockResolvedValueOnce([{ id: 2 }]);
    const withCat = await service.getById(1);
    expect(withCat.related).toEqual([{ id: 2 }]);
    expect(prisma.post.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { status: 'PUBLISHED', id: { not: 1 }, categoryId: 3 },
        take: 3,
      }),
    );

    prisma.post.findFirst.mockResolvedValueOnce({ id: 4, category: null });
    prisma.post.findMany.mockResolvedValueOnce([]);
    await service.getById(4);
    expect(prisma.post.findMany).toHaveBeenLastCalledWith(
      expect.objectContaining({
        where: { status: 'PUBLISHED', id: { not: 4 } },
        take: 3,
      }),
    );
  });
});
