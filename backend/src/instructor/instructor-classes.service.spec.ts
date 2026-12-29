import { BadRequestException, ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { InstructorClassesService } from './instructor-classes.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('InstructorClassesService', () => {
  const admin = { id: 1, email: 'a@x.com', role: 'ADMIN' };
  const instructor = { id: 2, email: 'i@x.com', role: 'INSTRUCTOR' };

  function setup() {
    const prisma = createPrismaMock();
    const ownership = { assertOwnsClass: vi.fn().mockResolvedValue(undefined) };
    const service = new InstructorClassesService(prisma as any, ownership as any);
    return { prisma, ownership, service };
  }

  it('listMine scopes INSTRUCTOR to own classes and maps session/student counts', async () => {
    const { prisma, service } = setup();
    prisma.class.findMany.mockResolvedValue([
      {
        id: 1,
        title: 'K1',
        courses: [{ course: { id: 10, title: 'JS' } }],
        syllabus: [{ recordUrl: 'https://r' }, { recordUrl: null }],
        _count: { students: 5, courses: 2, syllabus: 2 },
      },
    ]);
    prisma.class.count.mockResolvedValue(1);

    const res = await service.listMine(instructor, { page: 1, limit: 10 });
    expect(res.items[0].activeStudents).toBe(5);
    expect(res.items[0].coursesCount).toBe(2);
    expect(res.items[0].sessionsCount).toBe(2);
    expect(res.items[0].recordedSessionsCount).toBe(1);
  });

  it('updateStudent throws NotFoundException when count is 0', async () => {
    const { prisma, service } = setup();
    prisma.classStudent.updateMany.mockResolvedValue({ count: 0 });
    await expect(service.updateStudent(instructor, 1, 9, { status: 'INACTIVE' })).rejects.toThrow(
      NotFoundException,
    );
  });

  describe('addStudent', () => {
    it('rejects inactive class, invalid/non-student target, and duplicate member', async () => {
      const { prisma, service } = setup();

      prisma.class.findUniqueOrThrow.mockResolvedValueOnce({ isActive: false });
      await expect(service.addStudent(instructor, 1, { emailOrUsername: 's@x.com' })).rejects.toThrow(
        BadRequestException,
      );

      prisma.class.findUniqueOrThrow.mockResolvedValue({
        id: 1,
        isActive: true,
        instructorId: 2,
        price: new Prisma.Decimal(0),
        salePrice: null,
      });
      prisma.user.findFirst.mockResolvedValueOnce(null);
      await expect(service.addStudent(instructor, 1, { emailOrUsername: 'no' })).rejects.toThrow(
        BadRequestException,
      );

      prisma.user.findFirst.mockResolvedValueOnce({ id: 5, role: { name: 'INSTRUCTOR' } });
      await expect(service.addStudent(instructor, 1, { emailOrUsername: 'i2' })).rejects.toThrow(
        BadRequestException,
      );

      prisma.user.findFirst.mockResolvedValueOnce({ id: 5, role: { name: 'STUDENT' } });
      prisma.classStudent.findUnique.mockResolvedValueOnce({ classId: 1, userId: 5 });
      await expect(service.addStudent(instructor, 1, { emailOrUsername: 's@x.com' })).rejects.toThrow(
        ConflictException,
      );
    });

    it('blocks unpaid paid-class add for INSTRUCTOR but allows ADMIN', async () => {
      const { prisma, service } = setup();
      prisma.class.findUniqueOrThrow.mockResolvedValue({
        id: 1,
        isActive: true,
        instructorId: 2,
        price: new Prisma.Decimal(500000),
        salePrice: null,
      });
      prisma.user.findFirst.mockResolvedValue({ id: 5, fullName: 'Stu', role: { name: 'STUDENT' } });
      prisma.classStudent.findUnique.mockResolvedValue(null);
      prisma.enrollment.findFirst.mockResolvedValue(null);

      await expect(service.addStudent(instructor, 1, { emailOrUsername: 's@x.com' })).rejects.toThrow(
        ForbiddenException,
      );

      prisma.enrollment.create.mockResolvedValue({});
      prisma.classStudent.create.mockResolvedValue({ classId: 1, userId: 5, status: 'ACTIVE' });
      const res = await service.addStudent(admin, 1, { emailOrUsername: 's@x.com' });
      expect(res).toEqual({ classId: 1, userId: 5, fullName: 'Stu', status: 'ACTIVE' });
    });
  });

  describe('updateSyllabus', () => {
    it('rejects startDate >= endDate and replaces sessions when provided', async () => {
      const { prisma, service } = setup();
      prisma.class.findUniqueOrThrow
        .mockResolvedValueOnce({ startDate: new Date('2026-05-01'), endDate: new Date('2026-06-01') })
        .mockResolvedValueOnce({ startDate: new Date('2026-05-01'), endDate: new Date('2026-06-01') })
        .mockResolvedValueOnce({ id: 1, syllabus: [], courses: [] });

      await expect(
        service.updateSyllabus(instructor, 1, { startDate: '2026-07-01' }),
      ).rejects.toThrow(BadRequestException);

      prisma.class.update.mockResolvedValue({});
      prisma.classSession.deleteMany.mockResolvedValue({});
      prisma.classSession.createMany.mockResolvedValue({});
      await service.updateSyllabus(instructor, 1, {
        sessions: [{ objective: 'Intro', status: 'COMPLETED' }],
      });
      expect(prisma.classSession.deleteMany).toHaveBeenCalledWith({ where: { classId: 1 } });
      expect(prisma.classSession.createMany).toHaveBeenCalledWith({
        data: [expect.objectContaining({ classId: 1, sessionNo: 1, status: 'COMPLETED' })],
      });
    });
  });

  describe('setCourses', () => {
    it('preserves locked courses from other instructors and blocks assigning foreign course for INSTRUCTOR', async () => {
      const { prisma, service } = setup();

      prisma.classCourse.findMany.mockResolvedValue([
        { courseId: 99, course: { instructorId: 50 } }, // locked for instructor 2
      ]);
      prisma.course.findMany.mockResolvedValueOnce([{ id: 10, instructorId: 50 }]);
      await expect(service.setCourses(instructor, 1, { courseIds: [10] })).rejects.toThrow(
        ForbiddenException,
      );

      prisma.course.findMany.mockResolvedValueOnce([]);
      await expect(service.setCourses(instructor, 1, { courseIds: [999] })).rejects.toThrow(
        BadRequestException,
      );

      prisma.course.findMany.mockResolvedValueOnce([{ id: 20, instructorId: 2 }]);
      prisma.classCourse.deleteMany.mockResolvedValue({});
      prisma.classCourse.createMany.mockResolvedValue({});
      prisma.class.findUniqueOrThrow.mockResolvedValue({ id: 1, syllabus: [], courses: [] });
      await service.setCourses(instructor, 1, { courseIds: [20, 99] });

      expect(prisma.classCourse.deleteMany).toHaveBeenCalledWith({
        where: { classId: 1, courseId: { notIn: [99] } },
      });
      expect(prisma.classCourse.createMany).toHaveBeenCalledWith({
        data: [{ classId: 1, courseId: 20 }],
      });
    });
  });
});
