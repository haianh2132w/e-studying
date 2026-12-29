import { Logger } from '@nestjs/common';
import { AuditService } from './audit.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('AuditService', () => {
  it('saves audit entry with null defaults and field length truncation', async () => {
    const prisma = createPrismaMock();
    prisma.auditLog.create.mockResolvedValue({ id: 1 });
    const service = new AuditService(prisma as any);

    await service.log({
      action: 'A'.repeat(120),
      entity: 'E'.repeat(120),
      entityId: 'I'.repeat(80),
      ip: 'P'.repeat(80),
      metadata: { ok: true },
    });

    expect(prisma.auditLog.create).toHaveBeenCalledWith({
      data: {
        userId: null,
        action: 'A'.repeat(100),
        entity: 'E'.repeat(100),
        entityId: 'I'.repeat(50),
        ip: 'P'.repeat(64),
        metadata: { ok: true },
      },
    });
  });

  it('swallows DB errors and logs them', async () => {
    const errSpy = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    const prisma = createPrismaMock();
    prisma.auditLog.create.mockRejectedValue(new Error('disk full'));
    const service = new AuditService(prisma as any);

    await expect(
      service.log({ userId: 1, action: 'LOGIN', entity: 'Auth' }),
    ).resolves.toBeUndefined();

    expect(errSpy).toHaveBeenCalled();
  });
});
