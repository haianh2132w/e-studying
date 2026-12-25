import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { AccessService } from '../access/access.service.js';
import { OwnershipService } from '../ownership/ownership.service.js';
import type { AuthUser } from '../common/types/auth-user.js';
import {
  CreateFlashcardDeckDto,
  FlashcardDeckQueryDto,
  RecordFlashcardProgressDto,
  UpdateFlashcardDeckDto,
} from './dto/flashcard.dto.js';

const DECK_ACCESS_SELECT = {
  authorId: true,
  courseId: true,
  chapterId: true,
  classId: true,
  course: { select: { id: true, title: true, isActive: true, instructorId: true } },
  chapter: { select: { id: true, title: true, status: true } },
  class: { select: { id: true, title: true, isActive: true, instructorId: true } },
} satisfies Prisma.FlashcardDeckSelect;

const DECK_SELECT = {
  id: true,
  title: true,
  description: true,
  isPublic: true,
  ...DECK_ACCESS_SELECT,
  createdAt: true,
  updatedAt: true,
  author: { select: { id: true, fullName: true, avatarUrl: true } },
  cards: {
    orderBy: { position: 'asc' },
    select: { id: true, front: true, back: true, hint: true, tag: true, position: true },
  },
} satisfies Prisma.FlashcardDeckSelect;

type DeckAccessTarget = {
  authorId: number;
  courseId: number | null;
  chapterId: number | null;
  classId: number | null;
  course?: { isActive: boolean; instructorId: number } | null;
  chapter?: { status: string } | null;
  class?: { isActive: boolean; instructorId: number } | null;
};

@Injectable()
export class FlashcardsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: AccessService,
    private readonly ownership: OwnershipService,
  ) {}

  private async canSeeDeck(user: AuthUser, deck: DeckAccessTarget): Promise<boolean> {
    if (user.role === 'ADMIN' || deck.authorId === user.id) return true;

    const isChapterPublished = !deck.chapterId || deck.chapter?.status === 'PUBLISHED';

    if (deck.courseId) {
      if (deck.course?.instructorId === user.id) return true;
      if (
        deck.course?.isActive &&
        isChapterPublished &&
        (await this.access.canAccessCourse(user, deck.courseId))
      ) {
        return true;
      }
    }

    if (deck.classId) {
      if (deck.class?.instructorId === user.id) return true;
      if (deck.class?.isActive && isChapterPublished) {
        const [member, enrollment] = await Promise.all([
          this.prisma.classStudent.findUnique({
            where: { classId_userId: { classId: deck.classId, userId: user.id } },
            select: { status: true },
          }),
          this.prisma.enrollment.findFirst({
            where: { userId: user.id, classId: deck.classId, status: 'ACTIVE' },
            select: { id: true },
          }),
        ]);
        if (member?.status === 'ACTIVE' && enrollment) return true;
      }
    }

    return false;
  }

  private async enrichDecks<
    T extends DeckAccessTarget & {
      id: number;
      cards: Array<{ id: number; front: string; back: string; hint: string | null; tag: string | null; position: number }>;
    }
  >(user: AuthUser, decks: T[]) {
    const allCardIds = decks.flatMap((d) => d.cards.map((c) => c.id));
    const progressRows = allCardIds.length > 0
      ? await this.prisma.flashcardProgress.findMany({
          where: { userId: user.id, cardId: { in: allCardIds } },
          select: { cardId: true, status: true },
        })
      : [];
    const progressMap = new Map(progressRows.map((p) => [p.cardId, p.status]));

    return decks.map((deck) => {
      const cardsWithStatus = deck.cards.map((c) => ({
        ...c,
        status: progressMap.get(c.id) ?? null,
      }));
      const masteredCount = cardsWithStatus.filter((c) => c.status === 'MASTERED').length;
      return {
        ...deck,
        cards: cardsWithStatus,
        cardsCount: cardsWithStatus.length,
        masteredCount,
        unlocked: true,
      };
    });
  }

  async listDecks(user: AuthUser, query: FlashcardDeckQueryDto) {
    const where: Prisma.FlashcardDeckWhereInput = {
      ...(query.courseId ? { courseId: query.courseId } : {}),
      ...(query.chapterId ? { chapterId: query.chapterId } : {}),
      ...(query.classId ? { classId: query.classId } : {}),
    };

    if (query.scope === 'mine') {
      where.authorId = user.id;
    } else if (user.role !== 'ADMIN') {
      const [directCourses, classMemberships, ownedCourses, ownedClasses] = await Promise.all([
        this.prisma.enrollment.findMany({
          where: {
            userId: user.id,
            status: 'ACTIVE',
            courseId: { not: null },
            course: { isActive: true },
          },
          select: { courseId: true },
        }),
        this.prisma.classStudent.findMany({
          where: {
            userId: user.id,
            status: 'ACTIVE',
            class: {
              isActive: true,
              enrollments: { some: { userId: user.id, status: 'ACTIVE' } },
            },
          },
          select: {
            classId: true,
            class: {
              select: {
                courses: {
                  where: { course: { isActive: true } },
                  select: { courseId: true },
                },
              },
            },
          },
        }),
        user.role === 'INSTRUCTOR'
          ? this.prisma.course.findMany({ where: { instructorId: user.id }, select: { id: true } })
          : Promise.resolve([]),
        user.role === 'INSTRUCTOR'
          ? this.prisma.class.findMany({ where: { instructorId: user.id }, select: { id: true } })
          : Promise.resolve([]),
      ]);

      const ownedCourseIds = ownedCourses.map((c) => c.id);
      const ownedClassIds = ownedClasses.map((c) => c.id);
      const studentCourseIds = Array.from(
        new Set<number>([
          ...directCourses.map((e) => e.courseId).filter((id): id is number => id !== null),
          ...classMemberships.flatMap((m) => m.class.courses.map((cc) => cc.courseId)),
        ]),
      );
      const studentClassIds = Array.from(new Set<number>(classMemberships.map((m) => m.classId)));

      const publishedChapterFilter: Prisma.FlashcardDeckWhereInput = {
        OR: [{ chapterId: null }, { chapter: { status: 'PUBLISHED' } }],
      };

      where.OR = [
        { authorId: user.id },
        ...(ownedCourseIds.length > 0 ? [{ courseId: { in: ownedCourseIds } }] : []),
        ...(ownedClassIds.length > 0 ? [{ classId: { in: ownedClassIds } }] : []),
        ...(studentCourseIds.length > 0
          ? [{ AND: [{ courseId: { in: studentCourseIds } }, publishedChapterFilter] }]
          : []),
        ...(studentClassIds.length > 0
          ? [{ AND: [{ classId: { in: studentClassIds } }, publishedChapterFilter] }]
          : []),
      ];
    }

    const decks = await this.prisma.flashcardDeck.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      select: DECK_SELECT,
    });

    const items = await this.enrichDecks(user, decks);
    return { items, total: items.length };
  }

  async getDeck(user: AuthUser, deckId: number) {
    const deck = await this.prisma.flashcardDeck.findUnique({
      where: { id: deckId },
      select: DECK_SELECT,
    });
    if (!deck) throw new NotFoundException('Flashcard deck not found');
    if (!(await this.canSeeDeck(user, deck))) {
      throw new ForbiddenException('Enroll in the course or class to access this flashcard deck');
    }
    const [enriched] = await this.enrichDecks(user, [deck]);
    return enriched;
  }

  async createDeck(user: AuthUser, dto: CreateFlashcardDeckDto) {
    const isStaff = user.role === 'ADMIN' || user.role === 'INSTRUCTOR';

    if ((dto.courseId || dto.chapterId || dto.classId) && !isStaff) {
      throw new ForbiddenException('Only instructors and admins can attach flashcard decks to courses or classes');
    }

    let resolvedCourseId = dto.courseId ?? null;
    if (dto.chapterId) {
      const ch = await this.prisma.chapter.findUnique({
        where: { id: dto.chapterId },
        select: { id: true, courseId: true },
      });
      if (!ch) throw new BadRequestException('Chapter not found');
      resolvedCourseId = ch.courseId;
    }

    if (resolvedCourseId) {
      await this.ownership.assertOwnsCourse(user, resolvedCourseId);
    }
    if (dto.classId) {
      await this.ownership.assertOwnsClass(user, dto.classId);
    }

    const created = await this.prisma.flashcardDeck.create({
      data: {
        title: dto.title.trim(),
        description: dto.description?.trim() || null,
        isPublic: false,
        authorId: user.id,
        courseId: resolvedCourseId,
        chapterId: dto.chapterId ?? null,
        classId: dto.classId ?? null,
        cards: {
          create: dto.cards.map((c, idx) => ({
            position: idx + 1,
            front: c.front.trim(),
            back: c.back.trim(),
            hint: c.hint?.trim() || null,
            tag: c.tag?.trim() || null,
          })),
        },
      },
      select: DECK_SELECT,
    });

    const [enriched] = await this.enrichDecks(user, [created]);
    return enriched;
  }

  async updateDeck(user: AuthUser, deckId: number, dto: UpdateFlashcardDeckDto) {
    const existing = await this.prisma.flashcardDeck.findUnique({
      where: { id: deckId },
      select: { id: true, authorId: true },
    });
    if (!existing) throw new NotFoundException('Flashcard deck not found');
    if (existing.authorId !== user.id && user.role !== 'ADMIN') {
      throw new ForbiddenException('You can only edit your own flashcard decks');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.flashcardDeck.update({
        where: { id: deckId },
        data: {
          title: dto.title?.trim(),
          description: dto.description !== undefined ? dto.description.trim() || null : undefined,
        },
      });

      if (dto.cards) {
        const existingCards = await tx.flashcard.findMany({
          where: { deckId },
          select: { id: true },
        });
        const existingIds = new Set(existingCards.map((c) => c.id));
        const keptIds = new Set<number>();

        for (const [idx, c] of dto.cards.entries()) {
          const data = {
            position: idx + 1,
            front: c.front.trim(),
            back: c.back.trim(),
            hint: c.hint?.trim() || null,
            tag: c.tag?.trim() || null,
          };
          if (c.id && existingIds.has(c.id) && !keptIds.has(c.id)) {
            keptIds.add(c.id);
            await tx.flashcard.update({ where: { id: c.id }, data });
          } else {
            await tx.flashcard.create({ data: { deckId, ...data } });
          }
        }

        const removedIds = [...existingIds].filter((id) => !keptIds.has(id));
        if (removedIds.length > 0) {
          await tx.flashcard.deleteMany({ where: { deckId, id: { in: removedIds } } });
        }
      }
    });

    return this.getDeck(user, deckId);
  }

  async deleteDeck(user: AuthUser, deckId: number) {
    const existing = await this.prisma.flashcardDeck.findUnique({
      where: { id: deckId },
      select: { id: true, authorId: true },
    });
    if (!existing) throw new NotFoundException('Flashcard deck not found');
    if (existing.authorId !== user.id && user.role !== 'ADMIN') {
      throw new ForbiddenException('You can only delete your own flashcard decks');
    }
    await this.prisma.flashcardDeck.delete({ where: { id: deckId } });
    return { deleted: true, id: deckId };
  }

  async recordProgress(user: AuthUser, cardId: number, dto: RecordFlashcardProgressDto) {
    const card = await this.prisma.flashcard.findUnique({
      where: { id: cardId },
      select: {
        id: true,
        deck: { select: DECK_ACCESS_SELECT },
      },
    });
    if (!card) throw new NotFoundException('Flashcard not found');
    if (!(await this.canSeeDeck(user, card.deck))) {
      throw new ForbiddenException('Enroll in the course or class to study this flashcard');
    }

    const saved = await this.prisma.flashcardProgress.upsert({
      where: { userId_cardId: { userId: user.id, cardId } },
      update: { status: dto.status, reviewedAt: new Date() },
      create: { userId: user.id, cardId, status: dto.status },
    });
    return { cardId, status: saved.status, reviewedAt: saved.reviewedAt };
  }

  async resetDeckProgress(user: AuthUser, deckId: number) {
    const deck = await this.prisma.flashcardDeck.findUnique({
      where: { id: deckId },
      select: {
        id: true,
        ...DECK_ACCESS_SELECT,
        cards: { select: { id: true } },
      },
    });
    if (!deck) throw new NotFoundException('Flashcard deck not found');
    if (!(await this.canSeeDeck(user, deck))) {
      throw new ForbiddenException('You do not have access to this flashcard deck');
    }
    const cardIds = deck.cards.map((c) => c.id);
    if (cardIds.length > 0) {
      await this.prisma.flashcardProgress.deleteMany({
        where: { userId: user.id, cardId: { in: cardIds } },
      });
    }
    return { reset: true, deckId };
  }
}
