import { BadRequestException, ForbiddenException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

const { fsMocks, fsPromisesMocks } = vi.hoisted(() => ({
  fsMocks: { createReadStream: vi.fn(() => 'mock-stream') },
  fsPromisesMocks: {
    access: vi.fn(),
    mkdir: vi.fn(),
    stat: vi.fn(),
    unlink: vi.fn(),
    writeFile: vi.fn(),
  },
}));

vi.mock('fs', () => ({ createReadStream: fsMocks.createReadStream }));
vi.mock('fs/promises', () => fsPromisesMocks);

import { UploadsService } from './uploads.service.js';

const VALID_KEY = '11111111-2222-3333-4444-555555555555.pdf';
const PDF_BUF = Buffer.from('%PDF-1.7 hello');

describe('UploadsService', () => {
  let prisma: ReturnType<typeof createPrismaMock>;
  let ownership: { assertOwnsLesson: ReturnType<typeof vi.fn> };
  let access: { canAccessCourse: ReturnType<typeof vi.fn> };
  let service: UploadsService;
  const instructor = { id: 10, email: 'inst@x.com', role: 'INSTRUCTOR' };
  const student = { id: 20, email: 'stu@x.com', role: 'STUDENT' };

  beforeEach(() => {
    prisma = createPrismaMock();
    ownership = { assertOwnsLesson: vi.fn().mockResolvedValue({ chapterId: 1, courseId: 2 }) };
    access = { canAccessCourse: vi.fn().mockResolvedValue(true) };
    fsPromisesMocks.mkdir.mockResolvedValue(undefined);
    fsPromisesMocks.writeFile.mockResolvedValue(undefined);
    fsPromisesMocks.unlink.mockResolvedValue(undefined);
    fsPromisesMocks.access.mockResolvedValue(undefined);
    fsPromisesMocks.stat.mockResolvedValue({ size: 1234 });
    service = new UploadsService(prisma as any, ownership as any, access as any);
  });

  it('onModuleInit creates storage directory recursively', async () => {
    await service.onModuleInit();
    expect(fsPromisesMocks.mkdir).toHaveBeenCalledWith(expect.stringContaining('lesson-files'), {
      recursive: true,
    });
  });

  describe('attachLessonFile', () => {
    const file = {
      originalname: 'slides.pdf',
      mimetype: 'application/pdf',
      buffer: PDF_BUF,
      size: PDF_BUF.length,
    } as Express.Multer.File;

    it('rejects missing file, LINK lesson, and DOCUMENT > 20MB', async () => {
      await expect(service.attachLessonFile(instructor, 1, undefined)).rejects.toThrow(
        BadRequestException,
      );

      prisma.lesson.findUniqueOrThrow.mockResolvedValueOnce({ type: 'LINK', fileKey: null });
      await expect(service.attachLessonFile(instructor, 1, file)).rejects.toThrow(
        BadRequestException,
      );

      prisma.lesson.findUniqueOrThrow.mockResolvedValueOnce({ type: 'DOCUMENT', fileKey: null });
      await expect(
        service.attachLessonFile(instructor, 1, { ...file, size: 20 * 1024 * 1024 + 1 } as any),
      ).rejects.toThrow(BadRequestException);
    });

    it('writes file, updates DB, and unlinks previous fileKey', async () => {
      prisma.lesson.findUniqueOrThrow.mockResolvedValue({ type: 'DOCUMENT', fileKey: VALID_KEY });
      prisma.lesson.update.mockResolvedValue({});

      const res = await service.attachLessonFile(instructor, 1, file);

      expect(res).toEqual({ lessonId: 1, fileName: 'slides.pdf', size: PDF_BUF.length });
      expect(fsPromisesMocks.writeFile).toHaveBeenCalledTimes(1);
      expect(prisma.lesson.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { fileKey: expect.stringMatching(/\.pdf$/), fileName: 'slides.pdf' },
      });
      expect(fsPromisesMocks.unlink).toHaveBeenCalledWith(expect.stringContaining(VALID_KEY));
    });

    it('unlinks newly written file if DB update fails', async () => {
      prisma.lesson.findUniqueOrThrow.mockResolvedValue({ type: 'DOCUMENT', fileKey: null });
      prisma.lesson.update.mockRejectedValue(new Error('DB error'));

      await expect(service.attachLessonFile(instructor, 1, file)).rejects.toThrow('DB error');
      expect(fsPromisesMocks.unlink).toHaveBeenCalledTimes(1);
    });
  });

  describe('removeLessonFile', () => {
    it('throws NotFoundException when lesson has no fileKey', async () => {
      prisma.lesson.findUniqueOrThrow.mockResolvedValue({ fileKey: null });
      await expect(service.removeLessonFile(instructor, 1)).rejects.toThrow(NotFoundException);
    });

    it('clears DB fields and unlinks file', async () => {
      prisma.lesson.findUniqueOrThrow.mockResolvedValue({ fileKey: VALID_KEY });
      prisma.lesson.update.mockResolvedValue({});

      const res = await service.removeLessonFile(instructor, 1);

      expect(res.message).toContain('xóa');
      expect(prisma.lesson.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { fileKey: null, fileName: null },
      });
      expect(fsPromisesMocks.unlink).toHaveBeenCalledWith(expect.stringContaining(VALID_KEY));
    });
  });

  describe('openLessonFile', () => {
    const publishedLesson = {
      fileKey: VALID_KEY,
      fileName: 'slides.pdf',
      isPreview: false,
      status: 'PUBLISHED',
      chapter: { status: 'PUBLISHED', courseId: 2, course: { isActive: true, instructorId: 10 } },
    };

    it('throws NotFoundException when lesson or fileKey is missing', async () => {
      prisma.lesson.findUnique.mockResolvedValueOnce(null);
      await expect(service.openLessonFile(1, student)).rejects.toThrow(NotFoundException);

      prisma.lesson.findUnique.mockResolvedValueOnce({ ...publishedLesson, fileKey: null });
      await expect(service.openLessonFile(1, student)).rejects.toThrow(NotFoundException);
    });

    it('allows owning instructor to open draft file, but hides draft from students', async () => {
      const draft = { ...publishedLesson, status: 'DRAFT' };
      prisma.lesson.findUnique.mockResolvedValue(draft);

      const res = await service.openLessonFile(1, instructor);
      expect(res.fileSize).toBe(1234);
      expect(res.isVideo).toBe(false);
      expect(res.contentType).toBe('application/pdf');

      await expect(service.openLessonFile(1, student)).rejects.toThrow(NotFoundException);
    });

    it('allows anonymous access to preview lesson, requires auth and enrollment otherwise', async () => {
      prisma.lesson.findUnique.mockResolvedValueOnce({ ...publishedLesson, isPreview: true });
      const preview = await service.openLessonFile(1, null);
      expect(preview.fileName).toBe('slides.pdf');

      prisma.lesson.findUnique.mockResolvedValueOnce(publishedLesson);
      await expect(service.openLessonFile(1, null)).rejects.toThrow(UnauthorizedException);

      prisma.lesson.findUnique.mockResolvedValueOnce(publishedLesson);
      access.canAccessCourse.mockResolvedValueOnce(false);
      await expect(service.openLessonFile(1, student)).rejects.toThrow(ForbiddenException);
    });

    it('rejects invalid KEY_REGEX or missing file on disk', async () => {
      prisma.lesson.findUnique.mockResolvedValueOnce({ ...publishedLesson, fileKey: '../etc/passwd' });
      await expect(service.openLessonFile(1, student)).rejects.toThrow(NotFoundException);

      prisma.lesson.findUnique.mockResolvedValueOnce(publishedLesson);
      fsPromisesMocks.access.mockRejectedValueOnce(new Error('ENOENT'));
      await expect(service.openLessonFile(1, student)).rejects.toThrow(NotFoundException);
    });

    it('sets isVideo true for mp4 file', async () => {
      prisma.lesson.findUnique.mockResolvedValue({
        ...publishedLesson,
        fileKey: '11111111-2222-3333-4444-555555555555.mp4',
        fileName: 'intro.mp4',
      });

      const res = await service.openLessonFile(1, student);
      expect(res.isVideo).toBe(true);
      expect(res.contentType).toBe('video/mp4');
    });
  });
});
