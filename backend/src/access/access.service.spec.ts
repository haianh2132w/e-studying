import { AccessService } from './access.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('AccessService', () => {
  it('returns true immediately for ADMIN without querying Prisma', async () => {
    const prisma = createPrismaMock();
    const service = new AccessService(prisma as any);

    await expect(
      service.canAccessCourse({ id: 1, email: 'admin@x.com', role: 'ADMIN' }, 10),
    ).resolves.toBe(true);
    expect(prisma.course.findFirst).not.toHaveBeenCalled();
  });

  it('returns true for INSTRUCTOR who owns the course', async () => {
    const prisma = createPrismaMock();
    prisma.course.findFirst.mockResolvedValue({ id: 10 });
    const service = new AccessService(prisma as any);

    await expect(
      service.canAccessCourse({ id: 2, email: 'inst@x.com', role: 'INSTRUCTOR' }, 10),
    ).resolves.toBe(true);
    expect(prisma.course.findFirst).toHaveBeenCalledWith({
      where: { id: 10, instructorId: 2 },
      select: { id: true },
    });
    expect(prisma.enrollment.findFirst).not.toHaveBeenCalled();
  });

  it('falls through to enrollment check when INSTRUCTOR does not own the course', async () => {
    const prisma = createPrismaMock();
    prisma.course.findFirst.mockResolvedValue(null);
    prisma.enrollment.findFirst.mockResolvedValue({ id: 99 });
    const service = new AccessService(prisma as any);

    await expect(
      service.canAccessCourse({ id: 2, email: 'inst@x.com', role: 'INSTRUCTOR' }, 10),
    ).resolves.toBe(true);
    expect(prisma.enrollment.findFirst).toHaveBeenCalledWith({
      where: { userId: 2, courseId: 10, status: 'ACTIVE' },
      select: { id: true },
    });
  });

  it('returns true for STUDENT with active direct enrollment', async () => {
    const prisma = createPrismaMock();
    prisma.enrollment.findFirst.mockResolvedValue({ id: 5 });
    const service = new AccessService(prisma as any);

    await expect(
      service.canAccessCourse({ id: 3, email: 'stu@x.com', role: 'STUDENT' }, 10),
    ).resolves.toBe(true);
    expect(prisma.classStudent.findFirst).not.toHaveBeenCalled();
  });

  it('returns true for STUDENT enrolled via an active class', async () => {
    const prisma = createPrismaMock();
    prisma.enrollment.findFirst.mockResolvedValue(null);
    prisma.classStudent.findFirst.mockResolvedValue({ classId: 20, userId: 3 });
    const service = new AccessService(prisma as any);

    await expect(
      service.canAccessCourse({ id: 3, email: 'stu@x.com', role: 'STUDENT' }, 10),
    ).resolves.toBe(true);
    expect(prisma.classStudent.findFirst).toHaveBeenCalledWith({
      where: {
        userId: 3,
        status: 'ACTIVE',
        class: {
          isActive: true,
          courses: { some: { courseId: 10 } },
          enrollments: { some: { userId: 3, status: 'ACTIVE' } },
        },
      },
      select: { classId: true },
    });
  });

  it('returns false when user has no direct or class access', async () => {
    const prisma = createPrismaMock();
    prisma.enrollment.findFirst.mockResolvedValue(null);
    prisma.classStudent.findFirst.mockResolvedValue(null);
    const service = new AccessService(prisma as any);

    await expect(
      service.canAccessCourse({ id: 3, email: 'stu@x.com', role: 'STUDENT' }, 10),
    ).resolves.toBe(false);
  });
});
