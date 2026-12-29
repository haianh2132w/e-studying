import { ForbiddenException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { LessonsService } from './lessons.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('LessonsService', () => {
  const baseLesson = {
    id: 10,
    title: 'Intro',
    type: 'VIDEO',
    isPreview: false,
    content: null,
    resourceUrl: 'https://video.example/1',
    durationMin: 5,
    chapter: { id: 2, title: 'Ch1', course: { id: 9, title: 'Course' } },
  };
  const student = { id: 1, email: 's@x.com', role: 'STUDENT' };

  it('throws NotFoundException when lesson is missing or unpublished', async () => {
    const prisma = createPrismaMock();
    prisma.lesson.findFirst.mockResolvedValue(null);
    const service = new LessonsService(prisma as any, { canAccessCourse: vi.fn() } as any);

    await expect(service.getLesson(10, student)).rejects.toThrow(NotFoundException);
  });

  it('allows anonymous access to preview lessons', async () => {
    const prisma = createPrismaMock();
    prisma.lesson.findFirst.mockResolvedValue({ ...baseLesson, isPreview: true });
    const access = { canAccessCourse: vi.fn() };
    const service = new LessonsService(prisma as any, access as any);

    const res = await service.getLesson(10, null);

    expect(res.chapter).toEqual({ id: 2, title: 'Ch1' });
    expect(res.course).toEqual({ id: 9, title: 'Course' });
    expect(access.canAccessCourse).not.toHaveBeenCalled();
  });

  it('throws UnauthorizedException for non-preview lesson without user', async () => {
    const prisma = createPrismaMock();
    prisma.lesson.findFirst.mockResolvedValue(baseLesson);
    const service = new LessonsService(prisma as any, { canAccessCourse: vi.fn() } as any);

    await expect(service.getLesson(10, null)).rejects.toThrow(UnauthorizedException);
  });

  it('throws ForbiddenException when user lacks course access', async () => {
    const prisma = createPrismaMock();
    prisma.lesson.findFirst.mockResolvedValue(baseLesson);
    const access = { canAccessCourse: vi.fn().mockResolvedValue(false) };
    const service = new LessonsService(prisma as any, access as any);

    await expect(service.getLesson(10, student)).rejects.toThrow(ForbiddenException);
  });

  it('returns reshaped lesson when user has access', async () => {
    const prisma = createPrismaMock();
    prisma.lesson.findFirst.mockResolvedValue(baseLesson);
    const access = { canAccessCourse: vi.fn().mockResolvedValue(true) };
    const service = new LessonsService(prisma as any, access as any);

    const res = await service.getLesson(10, student);

    expect(res.id).toBe(10);
    expect(res.chapter).toEqual({ id: 2, title: 'Ch1' });
    expect(res.course).toEqual({ id: 9, title: 'Course' });
  });
});
