import { Prisma } from '@prisma/client';
import { AdminDashboardService } from './admin-dashboard.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('AdminDashboardService', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  function stubCounts(prisma: ReturnType<typeof createPrismaMock>) {
    prisma.user.count
      .mockResolvedValueOnce(100)
      .mockResolvedValueOnce(80)
      .mockResolvedValueOnce(15)
      .mockResolvedValueOnce(5);
    prisma.course.count.mockResolvedValue(20);
    prisma.class.count.mockResolvedValue(6);
    prisma.payment.aggregate
      .mockResolvedValueOnce({ _sum: { amount: new Prisma.Decimal(5000000) } })
      .mockResolvedValueOnce({ _sum: { amount: null } });
    prisma.payment.findMany.mockResolvedValue([
      { amount: new Prisma.Decimal(100000), paidAt: new Date('2026-06-15T10:00:00Z') },
    ]);
  }

  it('computes dashboard metrics, caches for 2 minutes, and recomputes after TTL', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-15T12:00:00Z'));

    const prisma = createPrismaMock();
    stubCounts(prisma);
    prisma.enrollment.groupBy
      .mockResolvedValueOnce([
        { courseId: 1, _count: { _all: 10 } },
        { courseId: 2, _count: { _all: 5 } },
      ])
      .mockResolvedValueOnce([{ classId: 9, _count: { _all: 4 } }]);
    prisma.course.findMany.mockResolvedValue([
      { id: 1, title: 'C1', instructor: { id: 10, fullName: 'Inst A' } },
      { id: 2, title: 'C2', instructor: { id: 10, fullName: 'Inst A' } },
    ]);
    prisma.class.findMany.mockResolvedValue([
      { id: 9, title: 'K1', instructor: { id: 11, fullName: 'Inst B' } },
    ]);

    const service = new AdminDashboardService(prisma as any);

    const first = await service.getDashboard();
    expect(first.cached).toBe(false);
    expect(first.revenue.total).toBe('5000000');
    expect(first.revenue.last30Days).toBe('0');
    expect(first.topCourses).toHaveLength(2);
    expect(first.topClasses).toHaveLength(1);
    expect(first.topInstructors[0]).toEqual({ id: 10, fullName: 'Inst A', enrollments: 15 });
    expect(first.monthlyRevenue).toHaveLength(12);
    expect(first.dailyRevenue).toHaveLength(30);

    const second = await service.getDashboard();
    expect(second.cached).toBe(true);
    expect(prisma.user.count).toHaveBeenCalledTimes(4);

    vi.advanceTimersByTime(120_001);
    stubCounts(prisma);
    prisma.enrollment.groupBy.mockResolvedValueOnce([]).mockResolvedValueOnce([]);
    const third = await service.getDashboard();
    expect(third.cached).toBe(false);
    expect(prisma.course.findMany).toHaveBeenCalledTimes(1);
    expect(prisma.class.findMany).toHaveBeenCalledTimes(1);
  });
});
