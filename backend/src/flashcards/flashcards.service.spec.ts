import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { FlashcardsService } from './flashcards.service.js';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

describe('FlashcardsService', () => {
  const admin = { id: 1, email: 'a@x.com', role: 'ADMIN' };
  const instructor = { id: 2, email: 'i@x.com', role: 'INSTRUCTOR' };
  const student = { id: 3, email: 's@x.com', role: 'STUDENT' };

  function setup() {
    const prisma = createPrismaMock();
    const access = { canAccessCourse: vi.fn().mockResolvedValue(true) };
    const ownership = {
      assertOwnsCourse: vi.fn().mockResolvedValue(undefined),
      assertOwnsClass: vi.fn().mockResolvedValue(undefined),
    };
    const service = new FlashcardsService(prisma as any, access as any, ownership as any);
    return { prisma, access, ownership, service };
  }

  const sampleDeck = {
    id: 10,
    title: 'Deck 1',
    authorId: 2,
    courseId: 5,
    chapterId: 7,
    classId: null,
    course: { id: 5, title: 'C', isActive: true, instructorId: 2 },
    chapter: { id: 7, title: 'Ch', status: 'PUBLISHED' },
    class: null,
    cards: [
      { id: 100, front: 'Q1', back: 'A1', position: 1 },
      { id: 101, front: 'Q2', back: 'A2', position: 2 },
    ],
  };

  describe('listDecks', () => {
    it('filters by authorId when scope is mine (even for ADMIN)', async () => {
      const { prisma, service } = setup();
      prisma.flashcardDeck.findMany.mockResolvedValue([sampleDeck]);
      prisma.flashcardProgress.findMany.mockResolvedValue([{ cardId: 100, status: 'MASTERED' }]);

      const res = await service.listDecks(admin, { scope: 'mine' });

      expect(prisma.flashcardDeck.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { authorId: 1 } }),
      );
      expect(res.items[0].cardsCount).toBe(2);
      expect(res.items[0].masteredCount).toBe(1);
    });

    it('builds OR visibility filter for STUDENT', async () => {
      const { prisma, service } = setup();
      prisma.enrollment.findMany.mockResolvedValue([{ courseId: 5 }]);
      prisma.classStudent.findMany.mockResolvedValue([
        { classId: 9, class: { courses: [{ courseId: 6 }] } },
      ]);
      prisma.flashcardDeck.findMany.mockResolvedValue([]);

      const res = await service.listDecks(student, {});

      expect(res).toEqual({ items: [], total: 0 });
      expect(prisma.flashcardDeck.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ OR: expect.any(Array) }),
        }),
      );
    });
  });

  describe('getDeck', () => {
    it('throws NotFoundException when deck missing', async () => {
      const { prisma, service } = setup();
      prisma.flashcardDeck.findUnique.mockResolvedValue(null);
      await expect(service.getDeck(student, 99)).rejects.toThrow(NotFoundException);
    });

    it('allows author/admin/enrolled student and blocks student on DRAFT chapter', async () => {
      const { prisma, access, service } = setup();

      prisma.flashcardDeck.findUnique.mockResolvedValueOnce(sampleDeck);
      prisma.flashcardProgress.findMany.mockResolvedValueOnce([]);
      const res = await service.getDeck(student, 10);
      expect(res.unlocked).toBe(true);
      expect(access.canAccessCourse).toHaveBeenCalledWith(student, 5);

      prisma.flashcardDeck.findUnique.mockResolvedValueOnce({
        ...sampleDeck,
        chapter: { id: 7, title: 'Ch', status: 'DRAFT' },
      });
      await expect(service.getDeck(student, 10)).rejects.toThrow(ForbiddenException);
    });
  });

  describe('createDeck', () => {
    it('blocks STUDENT from attaching deck to course/chapter/class', async () => {
      const { service } = setup();
      await expect(
        service.createDeck(student, { title: 'My Deck', courseId: 5, cards: [] }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('validates chapterId, checks ownership, and creates deck with 1-based positions', async () => {
      const { prisma, ownership, service } = setup();

      prisma.chapter.findUnique.mockResolvedValueOnce(null);
      await expect(
        service.createDeck(instructor, { title: 'D', chapterId: 77, cards: [] }),
      ).rejects.toThrow(BadRequestException);

      prisma.chapter.findUnique.mockResolvedValueOnce({ id: 7, courseId: 5 });
      prisma.flashcardDeck.create.mockResolvedValue(sampleDeck);
      prisma.flashcardProgress.findMany.mockResolvedValue([]);

      const res = await service.createDeck(instructor, {
        title: '  Deck 1  ',
        chapterId: 7,
        cards: [{ front: ' Q1 ', back: ' A1 ' }],
      });

      expect(ownership.assertOwnsCourse).toHaveBeenCalledWith(instructor, 5);
      expect(prisma.flashcardDeck.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            title: 'Deck 1',
            courseId: 5,
            chapterId: 7,
            isPublic: false,
            cards: { create: [{ front: 'Q1', back: 'A1', hint: null, tag: null, position: 1 }] },
          }),
        }),
      );
      expect(res.id).toBe(10);
    });
  });

  describe('updateDeck & deleteDeck', () => {
    it('throws NotFoundException or ForbiddenException for non-author non-admin', async () => {
      const { prisma, service } = setup();

      prisma.flashcardDeck.findUnique.mockResolvedValueOnce(null);
      await expect(service.updateDeck(instructor, 10, { title: 'X' })).rejects.toThrow(NotFoundException);

      prisma.flashcardDeck.findUnique.mockResolvedValueOnce({ id: 10, authorId: 2, cards: [] });
      await expect(service.updateDeck(student, 10, { title: 'X' })).rejects.toThrow(ForbiddenException);

      prisma.flashcardDeck.findUnique.mockResolvedValueOnce({ id: 10, authorId: 2 });
      await expect(service.deleteDeck(student, 10)).rejects.toThrow(ForbiddenException);
    });

    it('diffs cards preserving existing IDs, creating new, and deleting removed', async () => {
      const { prisma, service } = setup();
      prisma.flashcardDeck.findUnique
        .mockResolvedValueOnce({ id: 10, authorId: 2, cards: [{ id: 100 }, { id: 101 }] })
        .mockResolvedValueOnce(sampleDeck);
      prisma.flashcardDeck.update.mockResolvedValue({});
      prisma.flashcard.findMany.mockResolvedValueOnce([{ id: 100 }, { id: 101 }]);
      prisma.flashcard.deleteMany.mockResolvedValue({});
      prisma.flashcard.update.mockResolvedValue({});
      prisma.flashcard.create.mockResolvedValue({});
      prisma.flashcardProgress.findMany.mockResolvedValue([]);

      await service.updateDeck(instructor, 10, {
        title: 'Updated',
        description: '',
        cards: [
          { id: 100, front: 'Q1 updated', back: 'A1' },
          { front: 'New Q', back: 'New A' },
        ],
      });

      expect(prisma.flashcard.deleteMany).toHaveBeenCalledWith({
        where: { deckId: 10, id: { in: [101] } },
      });
      expect(prisma.flashcard.update).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: 100 }, data: expect.objectContaining({ position: 1 }) }),
      );
      expect(prisma.flashcard.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ deckId: 10, position: 2 }) }),
      );
    });

    it('deleteDeck removes deck for author or admin', async () => {
      const { prisma, service } = setup();
      prisma.flashcardDeck.findUnique.mockResolvedValue({ id: 10, authorId: 2 });
      prisma.flashcardDeck.delete.mockResolvedValue({});

      await expect(service.deleteDeck(admin, 10)).resolves.toEqual({ deleted: true, id: 10 });
    });
  });

  describe('progress', () => {
    it('recordProgress checks deck visibility and upserts status', async () => {
      const { prisma, service } = setup();
      prisma.flashcard.findUnique.mockResolvedValueOnce(null);
      await expect(
        service.recordProgress(student, 100, { status: 'MASTERED' }),
      ).rejects.toThrow(NotFoundException);

      prisma.flashcard.findUnique.mockResolvedValueOnce({ id: 100, deck: sampleDeck });
      prisma.flashcardProgress.upsert.mockResolvedValue({ cardId: 100, status: 'MASTERED' });
      const res = await service.recordProgress(student, 100, { status: 'MASTERED' });
      expect(res.status).toBe('MASTERED');
    });

    it('resetDeckProgress skips deleteMany when deck has no cards', async () => {
      const { prisma, service } = setup();
      prisma.flashcardDeck.findUnique.mockResolvedValue({ ...sampleDeck, cards: [] });

      const res = await service.resetDeckProgress(student, 10);
      expect(res).toEqual({ reset: true, deckId: 10 });
      expect(prisma.flashcardProgress.deleteMany).not.toHaveBeenCalled();
    });
  });
});
