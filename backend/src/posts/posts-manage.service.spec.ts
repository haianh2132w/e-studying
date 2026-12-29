import { BadRequestException, NotFoundException } from '@nestjs/common';
import { PostsManageService } from './posts-manage.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('PostsManageService', () => {
  const author = { id: 5, email: 'a@x.com', role: 'INSTRUCTOR' };

  it('create validates category, sanitizes HTML, and sets publishedAt only for PUBLISHED', async () => {
    const prisma = createPrismaMock();
    const service = new PostsManageService(prisma as any);

    prisma.setting.findFirst.mockResolvedValueOnce(null);
    await expect(
      service.create(author, { title: 'T', content: '<p>Hi</p>', categoryId: 99 }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.create(author, { title: 'T', content: '<script>alert(1)</script>' }),
    ).rejects.toThrow(BadRequestException);

    prisma.post.create.mockResolvedValueOnce({ id: 1, status: 'DRAFT' });
    await service.create(author, { title: 'T', content: '<p>Hello</p><script>x</script>' });
    expect(prisma.post.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          authorId: 5,
          content: '<p>Hello</p>',
          status: 'DRAFT',
          publishedAt: null,
        }),
      }),
    );

    prisma.post.create.mockResolvedValueOnce({ id: 2, status: 'PUBLISHED' });
    await service.create(author, { title: 'T2', content: '<p>Pub</p>', status: 'PUBLISHED' });
    expect(prisma.post.create).toHaveBeenLastCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: 'PUBLISHED',
          publishedAt: expect.any(Date),
        }),
      }),
    );
  });

  it('update enforces ownership and updates publishedAt only on status transitions', async () => {
    const prisma = createPrismaMock();
    const service = new PostsManageService(prisma as any);

    prisma.post.findFirst.mockResolvedValueOnce(null);
    await expect(service.update(author, 10, { title: 'X' })).rejects.toThrow(NotFoundException);

    prisma.post.findFirst.mockResolvedValueOnce({ id: 10, status: 'PUBLISHED', publishedAt: new Date() });
    prisma.post.update.mockResolvedValueOnce({ id: 10 });
    await service.update(author, 10, { status: 'PUBLISHED', title: 'Same status', categoryId: null });
    expect(prisma.post.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 10, authorId: 5 },
        data: expect.not.objectContaining({ publishedAt: expect.anything() }),
      }),
    );

    prisma.post.findFirst.mockResolvedValueOnce({ id: 10, status: 'PUBLISHED', publishedAt: new Date() });
    prisma.post.update.mockResolvedValueOnce({ id: 10 });
    await service.update(author, 10, { status: 'DRAFT' });
    expect(prisma.post.update).toHaveBeenLastCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: 'DRAFT', publishedAt: null }),
      }),
    );
  });

  it('remove throws NotFoundException when nothing deleted', async () => {
    const prisma = createPrismaMock();
    const service = new PostsManageService(prisma as any);

    prisma.post.deleteMany.mockResolvedValueOnce({ count: 0 });
    await expect(service.remove(author, 1)).rejects.toThrow(NotFoundException);

    prisma.post.deleteMany.mockResolvedValueOnce({ count: 1 });
    await expect(service.remove(author, 1)).resolves.toEqual({ message: 'Đã xóa bài viết' });
  });

  it('listMine sorts PUBLISHED by publishedAt and DRAFT by updatedAt', async () => {
    const prisma = createPrismaMock();
    const service = new PostsManageService(prisma as any);
    prisma.post.findMany.mockResolvedValue([]);
    prisma.post.count.mockResolvedValue(0);

    await service.listMine(5, 'PUBLISHED', { page: 1, limit: 10 });
    expect(prisma.post.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { publishedAt: 'desc' } }),
    );

    await service.listMine(5, 'DRAFT', { page: 1, limit: 10 });
    expect(prisma.post.findMany).toHaveBeenLastCalledWith(
      expect.objectContaining({ orderBy: { updatedAt: 'desc' } }),
    );
  });

  it('getMine throws NotFoundException for missing or foreign post', async () => {
    const prisma = createPrismaMock();
    prisma.post.findFirst.mockResolvedValue(null);
    await expect(new PostsManageService(prisma as any).getMine(5, 99)).rejects.toThrow(
      NotFoundException,
    );
  });
});
