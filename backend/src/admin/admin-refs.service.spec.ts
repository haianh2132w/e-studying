import { BadRequestException } from '@nestjs/common';
import { AdminRefsService } from './admin-refs.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('AdminRefsService', () => {
  it('assertCategory throws BadRequestException when missing or inactive', async () => {
    const prisma = createPrismaMock();
    const service = new AdminRefsService(prisma as any);

    prisma.setting.findFirst.mockResolvedValueOnce(null);
    await expect(service.assertCategory(1)).rejects.toThrow(BadRequestException);

    prisma.setting.findFirst.mockResolvedValueOnce({ id: 1 });
    await expect(service.assertCategory(1)).resolves.toBeUndefined();
  });

  it('assertInstructor throws BadRequestException when missing or not active INSTRUCTOR', async () => {
    const prisma = createPrismaMock();
    const service = new AdminRefsService(prisma as any);

    prisma.user.findFirst.mockResolvedValueOnce(null);
    await expect(service.assertInstructor(2)).rejects.toThrow(BadRequestException);

    prisma.user.findFirst.mockResolvedValueOnce({ id: 2 });
    await expect(service.assertInstructor(2)).resolves.toBeUndefined();
  });

  it('assertPrices rejects salePrice >= price and allows null/undefined/lower', () => {
    const service = new AdminRefsService(createPrismaMock() as any);
    expect(() => service.assertPrices(100, undefined)).not.toThrow();
    expect(() => service.assertPrices(100, null)).not.toThrow();
    expect(() => service.assertPrices(100, 99)).not.toThrow();
    expect(() => service.assertPrices(100, 100)).toThrow(BadRequestException);
    expect(() => service.assertPrices(100, 150)).toThrow(BadRequestException);
  });

  it('assertDates rejects start >= end', () => {
    const service = new AdminRefsService(createPrismaMock() as any);
    expect(() =>
      service.assertDates(new Date('2026-01-01'), new Date('2026-01-02')),
    ).not.toThrow();
    expect(() =>
      service.assertDates(new Date('2026-01-02'), new Date('2026-01-02')),
    ).toThrow(BadRequestException);
    expect(() =>
      service.assertDates(new Date('2026-01-03'), new Date('2026-01-02')),
    ).toThrow(BadRequestException);
  });
});
