import { BadRequestException, ConflictException } from '@nestjs/common';
import { InstructorQuizzesService } from './instructor-quizzes.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('InstructorQuizzesService', () => {
  const user = { id: 2, email: 'i@x.com', role: 'INSTRUCTOR' };

  function setup() {
    const prisma = createPrismaMock();
    const ownership = {
      assertOwnsChapter: vi.fn().mockResolvedValue({ courseId: 10 }),
      assertOwnsQuiz: vi.fn().mockResolvedValue({ chapterId: 5, courseId: 10 }),
      assertOwnsQuestion: vi.fn().mockResolvedValue({ quizId: 8 }),
    };
    const service = new InstructorQuizzesService(prisma as any, ownership as any);
    return { prisma, ownership, service };
  }

  it('create always creates DRAFT quiz', async () => {
    const { prisma, service } = setup();
    prisma.quiz.create.mockResolvedValue({ id: 8, status: 'DRAFT' });
    await service.create(user, 5, { title: 'Quiz 1' });
    expect(prisma.quiz.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ chapterId: 5, title: 'Quiz 1', status: 'DRAFT' }),
      }),
    );
  });

  it('update validates publishable quiz when setting PUBLISHED', async () => {
    const { prisma, service } = setup();

    prisma.question.findMany.mockResolvedValueOnce([]);
    await expect(service.update(user, 8, { status: 'PUBLISHED' })).rejects.toThrow(
      BadRequestException,
    );

    prisma.question.findMany.mockResolvedValueOnce([
      { id: 1, answers: [{ isCorrect: true }, { isCorrect: true }] },
    ]);
    await expect(service.update(user, 8, { status: 'PUBLISHED' })).rejects.toThrow(
      BadRequestException,
    );

    prisma.question.findMany.mockResolvedValueOnce([
      { id: 1, answers: [{ isCorrect: true }, { isCorrect: false }] },
    ]);
    prisma.quiz.update.mockResolvedValue({ id: 8, status: 'PUBLISHED' });
    await expect(service.update(user, 8, { status: 'PUBLISHED' })).resolves.toEqual({
      id: 8,
      status: 'PUBLISHED',
    });
  });

  it('addQuestion validates exactly 1 correct, non-empty, and unique answers', async () => {
    const { prisma, service } = setup();

    await expect(
      service.addQuestion(user, 8, {
        content: 'Q',
        answers: [
          { content: 'A', isCorrect: false },
          { content: 'B', isCorrect: false },
        ],
      }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.addQuestion(user, 8, {
        content: 'Q',
        answers: [
          { content: '   ', isCorrect: true },
          { content: 'B', isCorrect: false },
        ],
      }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.addQuestion(user, 8, {
        content: 'Q',
        answers: [
          { content: 'Same', isCorrect: true },
          { content: 'same', isCorrect: false },
        ],
      }),
    ).rejects.toThrow(BadRequestException);

    prisma.question.aggregate.mockResolvedValue({ _max: { position: 2 } });
    prisma.question.create.mockResolvedValue({ id: 99 });
    await service.addQuestion(user, 8, {
      content: ' Q1 ',
      answers: [
        { content: ' A ', isCorrect: true },
        { content: ' B ', isCorrect: false },
      ],
    });
    expect(prisma.question.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          quizId: 8,
          position: 3,
          answers: { create: [{ content: 'A', isCorrect: true }, { content: 'B', isCorrect: false }] },
        }),
      }),
    );
  });

  it('removeQuestion guards PUBLISHED quiz with <=1 question or attempts > 0', async () => {
    const { prisma, service } = setup();

    prisma.quiz.findUniqueOrThrow.mockResolvedValueOnce({
      status: 'PUBLISHED',
      _count: { questions: 1, attempts: 0 },
    });
    await expect(service.removeQuestion(user, 1)).rejects.toThrow(ConflictException);

    prisma.quiz.findUniqueOrThrow.mockResolvedValueOnce({
      status: 'PUBLISHED',
      _count: { questions: 3, attempts: 2 },
    });
    await expect(service.removeQuestion(user, 1)).rejects.toThrow(ConflictException);

    prisma.quiz.findUniqueOrThrow.mockResolvedValueOnce({
      status: 'PUBLISHED',
      _count: { questions: 2, attempts: 0 },
    });
    prisma.question.delete.mockResolvedValue({});
    await service.removeQuestion(user, 1);
    expect(prisma.question.delete).toHaveBeenCalledWith({ where: { id: 1 } });
  });

  it('remove blocks deleting any quiz with attempts > 0 regardless of status', async () => {
    const { prisma, service } = setup();

    prisma.quizAttempt.count.mockResolvedValueOnce(1);
    await expect(service.remove(user, 8)).rejects.toThrow(ConflictException);

    prisma.quizAttempt.count.mockResolvedValueOnce(0);
    prisma.quiz.delete.mockResolvedValue({});
    await service.remove(user, 8);
    expect(prisma.quiz.delete).toHaveBeenCalledWith({ where: { id: 8 } });
  });
});
