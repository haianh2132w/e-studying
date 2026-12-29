import { NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AdminClassesService } from './admin-classes.service.js';
import { createPrismaMock } from '../../../test/helpers/mock-prisma.js';

describe('AdminClassesService', () => {
  function setup() {
    const prisma = createPrismaMock();
    const refs = {
      assertCategory: vi.fn().mockResolvedValue(undefined),
      assertInstructor: vi.fn().mockResolvedValue(undefined),
      assertPrices: vi.fn(),
      assertDates: vi.fn(),
    };
    const service = new AdminClassesService(prisma as any, refs as any);
    return { prisma, refs, service };
  }

  it('list maps _count to activeStudents and coursesCount', async () => {
    const { prisma, service } = setup();
    prisma.class.findMany.mockResolvedValue([
      { id: 1, title: 'K1', _count: { students: 15, courses: 2 } },
    ]);
    prisma.class.count.mockResolvedValue(1);

    const res = await service.list({ page: 1, limit: 10 });
    expect(res.items[0].activeStudents).toBe(15);
    expect(res.items[0].coursesCount).toBe(2);
  });

  it('getOne throws NotFoundException when missing', async () => {
    const { prisma, service } = setup();
    prisma.class.findUnique.mockResolvedValue(null);
    await expect(service.getOne(9)).rejects.toThrow(NotFoundException);
  });

  it('create validates refs, prices, and dates', async () => {
    const { prisma, refs, service } = setup();
    prisma.class.create.mockResolvedValue({ id: 5 });

    await service.create({
      title: 'K2',
      categoryId: 1,
      instructorId: 2,
      price: 1000000,
      salePrice: 800000,
      startDate: '2026-06-01',
      endDate: '2026-08-01',
    });

    expect(refs.assertCategory).toHaveBeenCalledWith(1);
    expect(refs.assertInstructor).toHaveBeenCalledWith(2);
    expect(refs.assertPrices).toHaveBeenCalledWith(1000000, 800000);
    expect(refs.assertDates).toHaveBeenCalledWith(expect.any(Date), expect.any(Date));
  });

  it('update merges existing prices and dates before validation', async () => {
    const { prisma, refs, service } = setup();
    prisma.class.findUnique.mockResolvedValueOnce(null);
    await expect(service.update(1, { title: 'X' })).rejects.toThrow(NotFoundException);

    prisma.class.findUnique.mockResolvedValueOnce({
      id: 1,
      price: new Prisma.Decimal(1000000),
      salePrice: null,
      startDate: new Date('2026-06-01'),
      endDate: new Date('2026-08-01'),
    });
    prisma.class.update.mockResolvedValue({ id: 1 });
    await service.update(1, { salePrice: 700000, endDate: '2026-09-01' });

    expect(refs.assertPrices).toHaveBeenCalledWith(1000000, 700000);
    expect(refs.assertDates).toHaveBeenCalledWith(
      new Date('2026-06-01'),
      new Date('2026-09-01'),
    );
  });

  it('setStatus throws NotFoundException when count is 0', async () => {
    const { prisma, service } = setup();
    prisma.class.updateMany.mockResolvedValueOnce({ count: 0 });
    await expect(service.setStatus(1, false)).rejects.toThrow(NotFoundException);

    prisma.class.updateMany.mockResolvedValueOnce({ count: 1 });
    prisma.class.findUnique.mockResolvedValueOnce({ id: 1, isActive: false });
    await expect(service.setStatus(1, false)).resolves.toMatchObject({ isActive: false });
  });
});
