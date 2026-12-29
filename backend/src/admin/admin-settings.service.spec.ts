import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { AdminSettingsService } from './admin-settings.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('AdminSettingsService', () => {
  it('list filters and maps _count to usage', async () => {
    const prisma = createPrismaMock();
    prisma.setting.findMany.mockResolvedValue([
      {
        id: 1,
        type: 'CATEGORY',
        name: 'Backend',
        _count: { users: 0, courses: 3, classes: 1, posts: 2 },
      },
    ]);
    prisma.setting.count.mockResolvedValue(1);

    const res = await new AdminSettingsService(prisma as any).list({
      type: 'CATEGORY',
      isActive: true,
      q: 'Back',
      page: 1,
      limit: 10,
    });

    expect(res.items[0].usage).toEqual({ users: 0, courses: 3, classes: 1, posts: 2 });
    expect('_count' in res.items[0]).toBe(false);
  });

  it('getOne throws NotFoundException when missing', async () => {
    const prisma = createPrismaMock();
    prisma.setting.findUnique.mockResolvedValue(null);
    await expect(new AdminSettingsService(prisma as any).getOne(9)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('create rejects duplicate (type, name) with ConflictException', async () => {
    const prisma = createPrismaMock();
    const service = new AdminSettingsService(prisma as any);

    prisma.setting.findFirst.mockResolvedValueOnce({ id: 1 });
    await expect(service.create({ type: 'CATEGORY', name: 'BE' })).rejects.toThrow(ConflictException);

    prisma.setting.findFirst.mockResolvedValueOnce(null);
    prisma.setting.create.mockResolvedValue({ id: 2, type: 'CATEGORY', name: 'AI' });
    await expect(service.create({ type: 'CATEGORY', name: 'AI' })).resolves.toMatchObject({ id: 2 });
  });

  it('update blocks renaming ROLE and duplicate names, allows description-only update on ROLE', async () => {
    const prisma = createPrismaMock();
    const service = new AdminSettingsService(prisma as any);

    prisma.setting.findUnique.mockResolvedValueOnce({ id: 1, type: 'ROLE', name: 'ADMIN' });
    await expect(service.update(1, { name: 'SUPERADMIN' })).rejects.toThrow(BadRequestException);

    prisma.setting.findUnique.mockResolvedValueOnce({ id: 1, type: 'ROLE', name: 'ADMIN' });
    prisma.setting.update.mockResolvedValueOnce({ id: 1, description: 'Updated' });
    await expect(service.update(1, { description: 'Updated' })).resolves.toMatchObject({ id: 1 });

    prisma.setting.findUnique.mockResolvedValueOnce({ id: 2, type: 'CATEGORY', name: 'BE' });
    prisma.setting.findFirst.mockResolvedValueOnce({ id: 3 });
    await expect(service.update(2, { name: 'FE' })).rejects.toThrow(ConflictException);
  });

  it('setStatus blocks toggling ROLE and updates CATEGORY', async () => {
    const prisma = createPrismaMock();
    const service = new AdminSettingsService(prisma as any);

    prisma.setting.findUnique.mockResolvedValueOnce({ id: 1, type: 'ROLE', name: 'STUDENT' });
    await expect(service.setStatus(1, false)).rejects.toThrow(BadRequestException);

    prisma.setting.findUnique.mockResolvedValueOnce({ id: 2, type: 'CATEGORY', name: 'BE' });
    prisma.setting.update.mockResolvedValueOnce({ id: 2, isActive: false });
    await expect(service.setStatus(2, false)).resolves.toMatchObject({ isActive: false });
  });
});
