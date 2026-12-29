import { NotFoundException } from '@nestjs/common';
import { SupportService } from './support.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('SupportService', () => {
  const user = { id: 3, email: 's@x.com', role: 'STUDENT' };
  const admin = { id: 1, email: 'a@x.com', role: 'ADMIN' };

  it('create trims subject and description', async () => {
    const prisma = createPrismaMock();
    prisma.supportRequest.create.mockResolvedValue({ id: 1 });
    await new SupportService(prisma as any).create(user, {
      category: 'TECHNICAL',
      subject: '  Need help  ',
      description: '  Details  ',
    });

    expect(prisma.supportRequest.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          userId: 3,
          category: 'TECHNICAL',
          subject: 'Need help',
          description: 'Details',
        },
      }),
    );
  });

  it('listMine filters by userId and optional status', async () => {
    const prisma = createPrismaMock();
    prisma.supportRequest.findMany.mockResolvedValue([]);
    prisma.supportRequest.count.mockResolvedValue(0);

    const res = await new SupportService(prisma as any).listMine(user, {
      status: 'OPEN',
      page: 1,
      limit: 10,
    });

    expect(res).toEqual({ items: [], total: 0, page: 1, limit: 10, totalPages: 0 });
    expect(prisma.supportRequest.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: 3, status: 'OPEN' } }),
    );
  });

  it('listAdmin applies filters and builds global summary counts', async () => {
    const prisma = createPrismaMock();
    prisma.supportRequest.findMany.mockResolvedValue([{ id: 1 }]);
    prisma.supportRequest.count.mockResolvedValue(1);
    prisma.supportRequest.groupBy.mockResolvedValue([
      { status: 'OPEN', _count: { _all: 2 } },
      { status: 'RESOLVED', _count: { _all: 5 } },
    ]);

    const res = await new SupportService(prisma as any).listAdmin({
      status: 'OPEN',
      category: 'PAYMENT',
      role: 'STUDENT',
      q: '  qr  ',
      page: 1,
      limit: 10,
    });

    expect(res.summary).toEqual({
      total: 7,
      OPEN: 2,
      IN_PROGRESS: 0,
      RESOLVED: 5,
      REJECTED: 0,
    });
    expect(prisma.supportRequest.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          status: 'OPEN',
          category: 'PAYMENT',
          user: { role: { name: 'STUDENT' } },
          OR: expect.any(Array),
        }),
      }),
    );
  });

  it('getOneAdmin throws NotFoundException when missing', async () => {
    const prisma = createPrismaMock();
    prisma.supportRequest.findUnique.mockResolvedValue(null);
    await expect(new SupportService(prisma as any).getOneAdmin(99)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('handleAdmin sets resolvedAt, normalizes blank adminNote to null, and writes auditLog in transaction', async () => {
    const prisma = createPrismaMock();
    const service = new SupportService(prisma as any);

    prisma.supportRequest.findUnique.mockResolvedValueOnce(null);
    await expect(
      service.handleAdmin(admin, 1, { status: 'RESOLVED' }),
    ).rejects.toThrow(NotFoundException);

    prisma.supportRequest.findUnique.mockResolvedValueOnce({ id: 1, status: 'OPEN' });
    prisma.supportRequest.update.mockResolvedValueOnce({ id: 1, status: 'RESOLVED' });
    prisma.auditLog.create.mockResolvedValueOnce({});
    await service.handleAdmin(admin, 1, { status: 'RESOLVED', adminNote: '   ' }, '1.1.1.1');
    expect(prisma.supportRequest.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: 'RESOLVED',
          adminNote: null,
          handledById: 1,
          resolvedAt: expect.any(Date),
        }),
      }),
    );
    expect(prisma.auditLog.create).toHaveBeenCalledWith({
      data: {
        userId: 1,
        action: 'HANDLE_SUPPORT_REQUEST',
        entity: 'SupportRequest',
        entityId: '1',
        ip: '1.1.1.1',
        metadata: { previousStatus: 'OPEN', nextStatus: 'RESOLVED' },
      },
    });

    prisma.supportRequest.findUnique.mockResolvedValueOnce({ id: 1, status: 'RESOLVED' });
    prisma.supportRequest.update.mockResolvedValueOnce({ id: 1, status: 'IN_PROGRESS' });
    prisma.auditLog.create.mockResolvedValueOnce({});
    await service.handleAdmin(admin, 1, { status: 'IN_PROGRESS', adminNote: 'Working' });
    expect(prisma.supportRequest.update).toHaveBeenLastCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          resolvedAt: null,
          adminNote: 'Working',
        }),
      }),
    );
  });
});
