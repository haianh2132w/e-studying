import { vi, type Mock } from 'vitest';

const MODEL_NAMES = [
  'setting',
  'user',
  'authToken',
  'refreshToken',
  'course',
  'chapter',
  'lesson',
  'quiz',
  'question',
  'answer',
  'quizAttempt',
  'lessonProgress',
  'class',
  'classSession',
  'classCourse',
  'classStudent',
  'enrollment',
  'payment',
  'paymentTransaction',
  'post',
  'auditLog',
  'flashcardDeck',
  'flashcard',
  'flashcardProgress',
  'courseReview',
  'supportRequest',
] as const;

type ModelName = (typeof MODEL_NAMES)[number];

export interface PrismaModelMock {
  findUnique: Mock;
  findUniqueOrThrow: Mock;
  findFirst: Mock;
  findFirstOrThrow: Mock;
  findMany: Mock;
  create: Mock;
  createMany: Mock;
  update: Mock;
  updateMany: Mock;
  upsert: Mock;
  delete: Mock;
  deleteMany: Mock;
  count: Mock;
  aggregate: Mock;
  groupBy: Mock;
}

export type PrismaMock = Record<ModelName, PrismaModelMock> & {
  $queryRaw: Mock;
  $transaction: Mock;
};

function createModelMock(): PrismaModelMock {
  return {
    findUnique: vi.fn(),
    findUniqueOrThrow: vi.fn(),
    findFirst: vi.fn(),
    findFirstOrThrow: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    createMany: vi.fn(),
    update: vi.fn(),
    updateMany: vi.fn(),
    upsert: vi.fn(),
    delete: vi.fn(),
    deleteMany: vi.fn(),
    count: vi.fn(),
    aggregate: vi.fn(),
    groupBy: vi.fn(),
  };
}

export function createPrismaMock(): PrismaMock {
  const prisma = {} as PrismaMock;
  for (const name of MODEL_NAMES) {
    prisma[name] = createModelMock();
  }
  prisma.$queryRaw = vi.fn();
  prisma.$transaction = vi.fn((arg: unknown) => {
    if (typeof arg === 'function') {
      return (arg as (tx: PrismaMock) => unknown)(prisma);
    }
    return Promise.all(arg as Promise<unknown>[]);
  });
  return prisma;
}
