import { NotFoundException } from '@nestjs/common';
import { AdminPostsService } from './admin-posts.service.js';
import { createPrismaMock } from '../../../test/helpers/mock-prisma.js';

describe('AdminPostsService', () => {
  const admin = { id: 1, email: 'a@x.com', role: 'ADMIN' };

  it('list filters posts and paginates', async () => {
    const prisma = createPrismaMock();
    prisma.post.findMany.mockResolvedValue([{ id: 1 }]);
    prisma.post.count.mockResolvedValue(1);

    const res = await new AdminPostsService(prisma as any).list({
      q: 'Node',
      status: 'PUBLISHED',
      authorId: 2,
      categoryId: 3,
      page: 1,
      limit: 10,
    });
    expect(res.total).toBe(1);
  });

  it('getOne throws NotFoundException when missing', async () => {
    const prisma = createPrismaMock();
    prisma.post.findUnique.mockResolvedValue(null);
    await expect(new AdminPostsService(prisma as any).getOne(99)).rejects.toThrow(NotFoundException);
  });

  it('remove throws NotFoundException when missing, else deletes post and writes DELETE_POST audit log', async () => {
    const prisma = createPrismaMock();
    const service = new AdminPostsService(prisma as any);

    prisma.post.findUnique.mockResolvedValueOnce(null);
    await expect(service.remove(admin, 99, 'spam')).rejects.toThrow(NotFoundException);

    prisma.post.findUnique.mockResolvedValueOnce({
      id: 5,
      title: 'Bad Post',
      authorId: 2,
      status: 'PUBLISHED',
    });
    prisma.post.delete.mockResolvedValueOnce({});
    prisma.auditLog.create.mockResolvedValueOnce({});

    const res = await service.remove(admin, 5, 'spam', '1.2.3.4');
    expect(res.message).toContain('xóa');
    expect(prisma.post.delete).toHaveBeenCalledWith({ where: { id: 5 } });
    expect(prisma.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        userId: 1,
        action: 'DELETE_POST',
        entity: 'Post',
        entityId: '5',
        ip: '1.2.3.4',
        metadata: { reason: 'spam', title: 'Bad Post', authorId: 2, status: 'PUBLISHED' },
      }),
    });
  });
});
