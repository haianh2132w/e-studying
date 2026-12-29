import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { QuizzesService } from './quizzes.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('QuizzesService', () => {
  const user = { id: 4, email: 'stu@x.com', role: 'STUDENT' };

  function setup() {
    const prisma = createPrismaMock();
    const access = { canAccessCourse: vi.fn().mockResolvedValue(true) };
    const service = new QuizzesService(prisma as any, access as any);
    return { prisma, access, service };
  }

  describe('getQuiz', () => {
    it('throws NotFoundException or ForbiddenException when invalid', async () => {
      const { prisma, access, service } = setup();

      prisma.quiz.findFirst.mockResolvedValueOnce(null);
      await expect(service.getQuiz(1, user)).rejects.toThrow(NotFoundException);

      prisma.quiz.findFirst.mockResolvedValueOnce({ id: 1, chapter: { courseId: 5 } });
      access.canAccessCourse.mockResolvedValueOnce(false);
      await expect(service.getQuiz(1, user)).rejects.toThrow(ForbiddenException);
    });

    it('returns shuffled answers without exposing isCorrect', async () => {
      const { prisma, service } = setup();
      prisma.quiz.findFirst.mockResolvedValue({ id: 1, chapter: { courseId: 5 } });
      const answers = [
        { id: 1, content: 'A' },
        { id: 2, content: 'B' },
        { id: 3, content: 'C' },
      ];
      prisma.quiz.findUniqueOrThrow.mockResolvedValue({
        id: 1,
        title: 'Quiz 1',
        questions: [{ id: 10, content: 'Q1', answers }],
      });

      const res = await service.getQuiz(1, user);

      expect(prisma.quiz.findUniqueOrThrow).toHaveBeenCalledWith(
        expect.objectContaining({
          select: expect.objectContaining({
            questions: expect.objectContaining({
              select: expect.objectContaining({
                answers: { select: { id: true, content: true } },
              }),
            }),
          }),
        }),
      );
      expect(res.questions[0].answers.map((a) => a.id).sort((a, b) => a - b)).toEqual([1, 2, 3]);
    });
  });

  describe('submit', () => {
    const questions = [
      { id: 10, answers: [{ id: 101, isCorrect: true }, { id: 102, isCorrect: false }] },
      { id: 20, answers: [{ id: 201, isCorrect: false }, { id: 202, isCorrect: true }] },
    ];

    it('rejects empty quiz, unknown question, mismatched answer, and duplicate question', async () => {
      const { prisma, service } = setup();
      prisma.quiz.findFirst.mockResolvedValue({ id: 1, chapter: { courseId: 5 } });

      prisma.question.findMany.mockResolvedValueOnce([]);
      await expect(service.submit(1, user, { answers: [] })).rejects.toThrow(BadRequestException);

      prisma.question.findMany.mockResolvedValue(questions);
      await expect(
        service.submit(1, user, { answers: [{ questionId: 999, answerId: 101 }] }),
      ).rejects.toThrow(BadRequestException);

      await expect(
        service.submit(1, user, { answers: [{ questionId: 10, answerId: 202 }] }),
      ).rejects.toThrow(BadRequestException);

      await expect(
        service.submit(1, user, {
          answers: [
            { questionId: 10, answerId: 101 },
            { questionId: 10, answerId: 102 },
          ],
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('grades quiz, treats unanswered as wrong, persists attempt, and returns boolean results only', async () => {
      const { prisma, service } = setup();
      prisma.quiz.findFirst.mockResolvedValue({ id: 1, chapter: { courseId: 5 } });
      prisma.question.findMany.mockResolvedValue(questions);
      prisma.quizAttempt.create.mockResolvedValue({ id: 77 });

      const res = await service.submit(1, user, {
        answers: [{ questionId: 10, answerId: 101 }],
      });

      expect(res).toEqual({
        attemptId: 77,
        score: 1,
        total: 2,
        percent: 50,
        results: [
          { questionId: 10, correct: true },
          { questionId: 20, correct: false },
        ],
      });
      expect(prisma.quizAttempt.create).toHaveBeenCalledWith({
        data: { userId: 4, quizId: 1, score: 1, total: 2 },
      });
    });
  });
});
