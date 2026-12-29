import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { OwnershipService } from './ownership.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('OwnershipService', () => {
  const owner = { id: 10, email: 'owner@x.com', role: 'INSTRUCTOR' };
  const other = { id: 20, email: 'other@x.com', role: 'INSTRUCTOR' };
  const admin = { id: 1, email: 'admin@x.com', role: 'ADMIN' };

  describe('assertOwnsCourse', () => {
    it('throws NotFoundException if missing', async () => {
      const prisma = createPrismaMock();
      prisma.course.findUnique.mockResolvedValue(null);
      await expect(new OwnershipService(prisma as any).assertOwnsCourse(owner, 1)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('throws ForbiddenException for non-owner instructor', async () => {
      const prisma = createPrismaMock();
      prisma.course.findUnique.mockResolvedValue({ instructorId: 10 });
      await expect(new OwnershipService(prisma as any).assertOwnsCourse(other, 1)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('passes for owner and admin', async () => {
      const prisma = createPrismaMock();
      prisma.course.findUnique.mockResolvedValue({ instructorId: 10 });
      const service = new OwnershipService(prisma as any);
      await expect(service.assertOwnsCourse(owner, 1)).resolves.toBeUndefined();
      await expect(service.assertOwnsCourse(admin, 1)).resolves.toBeUndefined();
    });
  });

  describe('assertOwnsChapter', () => {
    it('throws NotFoundException / ForbiddenException and returns courseId for owner/admin', async () => {
      const prisma = createPrismaMock();
      const service = new OwnershipService(prisma as any);

      prisma.chapter.findUnique.mockResolvedValueOnce(null);
      await expect(service.assertOwnsChapter(owner, 5)).rejects.toThrow(NotFoundException);

      prisma.chapter.findUnique.mockResolvedValue({ courseId: 9, course: { instructorId: 10 } });
      await expect(service.assertOwnsChapter(other, 5)).rejects.toThrow(ForbiddenException);
      await expect(service.assertOwnsChapter(owner, 5)).resolves.toEqual({ courseId: 9 });
      await expect(service.assertOwnsChapter(admin, 5)).resolves.toEqual({ courseId: 9 });
    });
  });

  describe('assertOwnsLesson', () => {
    it('throws NotFoundException / ForbiddenException and returns chapterId and courseId', async () => {
      const prisma = createPrismaMock();
      const service = new OwnershipService(prisma as any);

      prisma.lesson.findUnique.mockResolvedValueOnce(null);
      await expect(service.assertOwnsLesson(owner, 3)).rejects.toThrow(NotFoundException);

      prisma.lesson.findUnique.mockResolvedValue({
        chapterId: 5,
        chapter: { courseId: 9, course: { instructorId: 10 } },
      });
      await expect(service.assertOwnsLesson(other, 3)).rejects.toThrow(ForbiddenException);
      await expect(service.assertOwnsLesson(owner, 3)).resolves.toEqual({ chapterId: 5, courseId: 9 });
      await expect(service.assertOwnsLesson(admin, 3)).resolves.toEqual({ chapterId: 5, courseId: 9 });
    });
  });

  describe('assertOwnsQuiz', () => {
    it('throws NotFoundException / ForbiddenException and returns chapterId and courseId', async () => {
      const prisma = createPrismaMock();
      const service = new OwnershipService(prisma as any);

      prisma.quiz.findUnique.mockResolvedValueOnce(null);
      await expect(service.assertOwnsQuiz(owner, 4)).rejects.toThrow(NotFoundException);

      prisma.quiz.findUnique.mockResolvedValue({
        chapterId: 6,
        chapter: { courseId: 11, course: { instructorId: 10 } },
      });
      await expect(service.assertOwnsQuiz(other, 4)).rejects.toThrow(ForbiddenException);
      await expect(service.assertOwnsQuiz(owner, 4)).resolves.toEqual({ chapterId: 6, courseId: 11 });
      await expect(service.assertOwnsQuiz(admin, 4)).resolves.toEqual({ chapterId: 6, courseId: 11 });
    });
  });

  describe('assertOwnsClass', () => {
    it('throws NotFoundException / ForbiddenException and passes for owner/admin', async () => {
      const prisma = createPrismaMock();
      const service = new OwnershipService(prisma as any);

      prisma.class.findUnique.mockResolvedValueOnce(null);
      await expect(service.assertOwnsClass(owner, 2)).rejects.toThrow(NotFoundException);

      prisma.class.findUnique.mockResolvedValue({ instructorId: 10 });
      await expect(service.assertOwnsClass(other, 2)).rejects.toThrow(ForbiddenException);
      await expect(service.assertOwnsClass(owner, 2)).resolves.toBeUndefined();
      await expect(service.assertOwnsClass(admin, 2)).resolves.toBeUndefined();
    });
  });

  describe('assertOwnsQuestion', () => {
    it('throws NotFoundException / ForbiddenException and returns quizId', async () => {
      const prisma = createPrismaMock();
      const service = new OwnershipService(prisma as any);

      prisma.question.findUnique.mockResolvedValueOnce(null);
      await expect(service.assertOwnsQuestion(owner, 7)).rejects.toThrow(NotFoundException);

      prisma.question.findUnique.mockResolvedValue({
        quizId: 4,
        quiz: { chapter: { course: { instructorId: 10 } } },
      });
      await expect(service.assertOwnsQuestion(other, 7)).rejects.toThrow(ForbiddenException);
      await expect(service.assertOwnsQuestion(owner, 7)).resolves.toEqual({ quizId: 4 });
      await expect(service.assertOwnsQuestion(admin, 7)).resolves.toEqual({ quizId: 4 });
    });
  });
});
