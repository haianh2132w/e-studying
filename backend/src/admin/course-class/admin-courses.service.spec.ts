import { NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AdminCoursesService } from './admin-courses.service.js';
import { createPrismaMock } from '../../../test/helpers/mock-prisma.js';

describe('AdminCoursesService', () => {
  function setup() {
    const prisma = createPrismaMock();
    const refs = {
      assertCategory: vi.fn().mockResolvedValue(undefined),
      assertInstructor: vi.fn().mockResolvedValue(undefined),
      assertPrices: vi.fn(),
    };
    const service = new AdminCoursesService(prisma as any, refs as any);
    return { prisma, refs, service };
  }

  it('list maps _count to chaptersCount and activeEnrollments', async () => {
    const { prisma, service } = setup();
    prisma.course.findMany.mockResolvedValue([
      { id: 1, title: 'C1', _count: { chapters: 4, enrollments: 12 } },
    ]);
    prisma.course.count.mockResolvedValue(1);

    const res = await service.list({ page: 1, limit: 10 });
    expect(res.items[0].chaptersCount).toBe(4);
    expect(res.items[0].activeEnrollments).toBe(12);
  });

  it('getOne throws NotFoundException when missing', async () => {
    const { prisma, service } = setup();
    prisma.course.findUnique.mockResolvedValue(null);
    await expect(service.getOne(9)).rejects.toThrow(NotFoundException);
  });

  it('create validates refs and creates course', async () => {
    const { prisma, refs, service } = setup();
    prisma.course.create.mockResolvedValue({ id: 10 });

    await service.create({
      title: 'TS',
      categoryId: 1,
      instructorId: 2,
      price: 200000,
      salePrice: 150000,
    });

    expect(refs.assertCategory).toHaveBeenCalledWith(1);
    expect(refs.assertInstructor).toHaveBeenCalledWith(2);
    expect(refs.assertPrices).toHaveBeenCalledWith(200000, 150000);
  });

  it('update merges existing Decimal price/salePrice before assertPrices', async () => {
    const { prisma, refs, service } = setup();

    prisma.course.findUnique.mockResolvedValueOnce(null);
    await expect(service.update(1, { title: 'X' })).rejects.toThrow(NotFoundException);

    prisma.course.findUnique.mockResolvedValueOnce({
      id: 1,
      price: new Prisma.Decimal(500000),
      salePrice: new Prisma.Decimal(300000),
    });
    prisma.course.update.mockResolvedValue({ id: 1 });
    await service.update(1, { price: 400000 });
    expect(refs.assertPrices).toHaveBeenCalledWith(400000, 300000);
  });

  it('setStatus throws NotFoundException when count is 0', async () => {
    const { prisma, service } = setup();
    prisma.course.updateMany.mockResolvedValueOnce({ count: 0 });
    await expect(service.setStatus(1, false)).rejects.toThrow(NotFoundException);

    prisma.course.updateMany.mockResolvedValueOnce({ count: 1 });
    prisma.course.findUnique.mockResolvedValueOnce({ id: 1, isActive: false });
    await expect(service.setStatus(1, false)).resolves.toMatchObject({ isActive: false });
  });
});
