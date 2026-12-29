import { BadRequestException, ConflictException } from '@nestjs/common';
import ExcelJS from 'exceljs';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';
import { buildXlsxBuffer } from '../../test/helpers/mock-context.js';
import { XLSX_MIME } from './xlsx-reader.js';

const { bcryptMocks } = vi.hoisted(() => ({
  bcryptMocks: { hash: vi.fn().mockResolvedValue('bulk-hash') },
}));

vi.mock('bcrypt', () => ({
  hash: bcryptMocks.hash,
  default: bcryptMocks,
}));

import { ImportsService } from './imports.service.js';

describe('ImportsService', () => {
  const admin = { id: 1, email: 'admin@x.com', role: 'ADMIN' };
  let prisma: ReturnType<typeof createPrismaMock>;
  let ownership: { assertOwnsClass: ReturnType<typeof vi.fn>; assertOwnsChapter: ReturnType<typeof vi.fn> };
  let classes: { addStudent: ReturnType<typeof vi.fn> };
  let audit: { log: ReturnType<typeof vi.fn> };
  let service: ImportsService;

  const toUpload = (buffer: Buffer) => ({
    originalname: 'import.xlsx',
    mimetype: XLSX_MIME,
    buffer,
    size: buffer.length,
  });

  beforeEach(() => {
    prisma = createPrismaMock();
    ownership = {
      assertOwnsClass: vi.fn().mockResolvedValue(undefined),
      assertOwnsChapter: vi.fn().mockResolvedValue({ courseId: 1 }),
    };
    classes = { addStudent: vi.fn().mockResolvedValue({}) };
    audit = { log: vi.fn().mockResolvedValue(undefined) };
    bcryptMocks.hash.mockResolvedValue('bulk-hash');
    service = new ImportsService(prisma as any, ownership as any, classes as any, audit as any);
  });

  it('importUsers handles partial import, DB/file duplicates, single bcrypt hash, and audit log', async () => {
    const buf = await buildXlsxBuffer([
      ['email', 'username', 'fullName', 'role'],
      ['ok@x.com', 'ok_user', 'OK User', 'student'],
      ['OK@x.com', 'dup_file', 'Dup File', 'STUDENT'],
      ['existing@x.com', 'new_u', 'Existing', 'STUDENT'],
      ['badrole@x.com', 'bad_r', 'Bad Role', 'GHOST'],
    ]);
    prisma.setting.findMany.mockResolvedValue([{ id: 2, name: 'STUDENT' }]);
    prisma.user.findMany.mockResolvedValue([{ email: 'existing@x.com', username: 'taken' }]);
    prisma.user.createMany.mockResolvedValue({ count: 1 });

    const res = await service.importUsers(admin, toUpload(buf));

    expect(res.total).toBe(4);
    expect(res.created).toBe(1);
    expect(res.failedCount).toBe(3);
    expect(bcryptMocks.hash).toHaveBeenCalledTimes(1);
    expect(prisma.user.createMany).toHaveBeenCalledTimes(1);
    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'IMPORT', entity: 'users' }),
    );
  });

  it('importCourses validates category/instructor, salePrice < price, and deduplicates by instructor|title', async () => {
    const buf = await buildXlsxBuffer([
      ['title', 'price', 'salePrice', 'category', 'instructorEmail'],
      ['Course A', 500000, 300000, 'Backend', 'inst@x.com'],
      ['course a', 500000, 300000, 'Backend', 'inst@x.com'],
      ['Bad Sale', 100000, 100000, 'Backend', 'inst@x.com'],
    ]);
    prisma.setting.findMany.mockResolvedValue([{ id: 1, name: 'Backend' }]);
    prisma.user.findMany.mockResolvedValue([{ id: 9, email: 'inst@x.com' }]);
    prisma.course.findMany.mockResolvedValue([]);
    prisma.course.createMany.mockResolvedValue({ count: 1 });

    const res = await service.importCourses(admin, toUpload(buf));
    expect(res.created).toBe(1);
    expect(res.failedCount).toBe(2);
  });

  it('importClasses validates dates/prices and deduplicates by instructor|title|startDate', async () => {
    const buf = await buildXlsxBuffer([
      ['title', 'price', 'salePrice', 'startDate', 'endDate', 'category', 'instructorEmail'],
      ['Class A', 1000000, 800000, '2026-06-01', '2026-08-01', 'Backend', 'inst@x.com'],
      ['Bad Date', 1000000, null, '2026-09-01', '2026-08-01', 'Backend', 'inst@x.com'],
    ]);
    prisma.setting.findMany.mockResolvedValue([{ id: 1, name: 'Backend' }]);
    prisma.user.findMany.mockResolvedValue([{ id: 9, email: 'inst@x.com' }]);
    prisma.class.findMany.mockResolvedValue([]);
    prisma.class.createMany.mockResolvedValue({ count: 1 });

    const res = await service.importClasses(admin, toUpload(buf));
    expect(res.created).toBe(1);
    expect(res.failedCount).toBe(1);
  });

  it('importClassStudents checks ownership first, catches HttpException per row, and rethrows unexpected errors', async () => {
    const buf = await buildXlsxBuffer([
      ['emailOrUsername'],
      ['ok@x.com'],
      ['dup@x.com'],
    ]);
    prisma.class.findUniqueOrThrow.mockResolvedValue({ isActive: true });
    classes.addStudent
      .mockResolvedValueOnce({})
      .mockRejectedValueOnce(new ConflictException('Already in class'));

    const res = await service.importClassStudents(admin, 5, toUpload(buf));
    expect(ownership.assertOwnsClass).toHaveBeenCalledWith(admin, 5);
    expect(res.created).toBe(1);
    expect(res.failedCount).toBe(1);

    classes.addStudent.mockRejectedValueOnce(new Error('DB crash'));
    await expect(service.importClassStudents(admin, 5, toUpload(buf))).rejects.toThrow('DB crash');
  });

  it('importQuiz is all-or-nothing on errors and creates DRAFT quiz when all rows valid', async () => {
    const badBuf = await buildXlsxBuffer([
      ['question', 'answerA', 'answerB', 'correct'],
      ['Q1', 'Same', 'same', 'A'],
      ['Q2', 'A', 'B', 'C'],
    ]);
    await expect(service.importQuiz(admin, 3, { title: 'Quiz' }, toUpload(badBuf))).rejects.toThrow(
      BadRequestException,
    );
    expect(prisma.quiz.create).not.toHaveBeenCalled();
    expect(audit.log).not.toHaveBeenCalled();

    const goodBuf = await buildXlsxBuffer([
      ['question', 'answerA', 'answerB', 'correct'],
      ['1+1=?', '1', '2', 'B'],
    ]);
    prisma.quiz.create.mockResolvedValue({ id: 50, title: 'Quiz', status: 'DRAFT' });
    const res = await service.importQuiz(admin, 3, { title: 'Quiz' }, toUpload(goodBuf));
    expect(res.created).toBe(1);
    expect(res.quiz.id).toBe(50);
    expect(audit.log).toHaveBeenCalled();
  });

  it('buildTemplate returns null for unknown type and 2-sheet xlsx buffer for known types', async () => {
    await expect(service.buildTemplate('nope')).resolves.toBeNull();

    const buf = await service.buildTemplate('users');
    expect(buf).toBeInstanceOf(Buffer);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buf as any);
    expect(wb.worksheets.map((s) => s.name)).toEqual(['Data', 'Huong dan']);
  });
});
