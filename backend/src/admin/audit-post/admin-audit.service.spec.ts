import { BadRequestException } from '@nestjs/common';
import { AdminAuditService } from './admin-audit.service.js';
import { createPrismaMock } from '../../../test/helpers/mock-prisma.js';

describe('AdminAuditService', () => {
  it('expands YYYY-MM-DD to end of UTC day and applies filters', async () => {
    const prisma = createPrismaMock();
    prisma.auditLog.findMany.mockResolvedValue([{ id: 1 }]);
    prisma.auditLog.count.mockResolvedValue(1);

    const res = await new AdminAuditService(prisma as any).list({
      userId: 5,
      action: 'POST',
      entity: '/api/x',
      from: '2026-01-01',
      to: '2026-01-31',
      page: 1,
      limit: 10,
    });

    expect(res.total).toBe(1);
    const callArg = prisma.auditLog.findMany.mock.calls[0][0];
    expect(callArg.where.userId).toBe(5);
    expect(callArg.where.createdAt.lte.toISOString()).toBe('2026-01-31T23:59:59.999Z');
  });

  it('throws BadRequestException when from > to', async () => {
    const prisma = createPrismaMock();
    await expect(
      new AdminAuditService(prisma as any).list({
        from: '2026-02-01',
        to: '2026-01-01',
        page: 1,
        limit: 10,
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
