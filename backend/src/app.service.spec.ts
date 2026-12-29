import { AppService } from './app.service.js';
import { createPrismaMock } from '../test/helpers/mock-prisma.js';

describe('AppService', () => {
  it('returns db up when SELECT 1 succeeds', async () => {
    const prisma = createPrismaMock();
    prisma.$queryRaw.mockResolvedValue([{ '1': 1 }]);
    const service = new AppService(prisma as any);

    const res = await service.getHealth();

    expect(res.status).toBe('ok');
    expect(res.db).toBe('up');
    expect(new Date(res.time).toISOString()).toBe(res.time);
  });

  it('returns db down without throwing when query fails', async () => {
    const prisma = createPrismaMock();
    prisma.$queryRaw.mockRejectedValue(new Error('DB connection lost'));
    const service = new AppService(prisma as any);

    const res = await service.getHealth();

    expect(res.status).toBe('ok');
    expect(res.db).toBe('down');
    expect(typeof res.time).toBe('string');
  });
});
