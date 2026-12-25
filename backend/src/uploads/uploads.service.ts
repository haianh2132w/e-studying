import {
  BadRequestException, ForbiddenException, Injectable, NotFoundException,
  OnModuleInit, UnauthorizedException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { createReadStream } from 'fs';
<<<<<<< HEAD
import { access, mkdir, stat, unlink, writeFile } from 'fs/promises';
=======
import { access, mkdir, unlink, writeFile } from 'fs/promises';
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
import { extname, join } from 'path';
import { PrismaService } from '../prisma/prisma.service.js';
import { OwnershipService } from '../ownership/ownership.service.js';
import { AccessService } from '../access/access.service.js';
import type { AuthUser } from '../common/types/auth-user.js';
<<<<<<< HEAD
import { DOC_TYPES, VIDEO_TYPES, LESSON_FILE_TYPES, cleanFileName, validateUpload } from './file-validator.js';
=======
import { DOC_TYPES, cleanFileName, validateUpload } from './file-validator.js';
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
import type {} from 'multer';

const STORAGE_DIR = join(process.cwd(), 'storage', 'lesson-files');
// Tên file lưu trên đĩa luôn có dạng này (do server tạo), kiểm tra lại trước khi đọc
<<<<<<< HEAD
const KEY_REGEX = /^[0-9a-f-]{36}\.(pdf|docx|pptx|mp4|webm)$/;
=======
const KEY_REGEX = /^[0-9a-f-]{36}\.(pdf|docx|pptx)$/;
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be

@Injectable()
export class UploadsService implements OnModuleInit {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ownership: OwnershipService,
    private readonly access: AccessService,
  ) {}

  async onModuleInit() {
    await mkdir(STORAGE_DIR, { recursive: true });
  }

  private async safeUnlink(key: string) {
    if (!KEY_REGEX.test(key)) return;
    await unlink(join(STORAGE_DIR, key)).catch(() => undefined);
  }

  // Giảng viên đính kèm (hoặc thay) file cho bài học
  async attachLessonFile(user: AuthUser, lessonId: number, file?: Express.Multer.File) {
    if (!file) throw new BadRequestException('Thiếu file (tên trường phải là "file")');
    await this.ownership.assertOwnsLesson(user, lessonId);

    const lesson = await this.prisma.lesson.findUniqueOrThrow({
      where: { id: lessonId },
      select: { type: true, fileKey: true },
    });
<<<<<<< HEAD
    if (lesson.type !== 'DOCUMENT' && lesson.type !== 'VIDEO') {
      throw new BadRequestException('Chỉ bài học dạng VIDEO hoặc DOCUMENT mới đính kèm được file');
    }

    if (lesson.type === 'DOCUMENT' && file.size > 20 * 1024 * 1024) {
      throw new BadRequestException('File tài liệu tối đa 20MB');
    }

    const allowedTypes = lesson.type === 'VIDEO' ? VIDEO_TYPES : DOC_TYPES;
    const ext = validateUpload(file, allowedTypes);
=======
    if (lesson.type !== 'DOCUMENT') {
      throw new BadRequestException('Chỉ bài học dạng DOCUMENT mới đính kèm được file');
    }

    const ext = validateUpload(file, DOC_TYPES);
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
    const key = `${randomUUID()}.${ext}`; // tên do server đặt, không dùng tên của client
    const fileName = cleanFileName(file.originalname, ext);

    await writeFile(join(STORAGE_DIR, key), file.buffer, { flag: 'wx' });
    try {
      await this.prisma.lesson.update({
        where: { id: lessonId },
        data: { fileKey: key, fileName },
      });
    } catch (e) {
      await this.safeUnlink(key); // ghi DB lỗi thì không để file mồ côi
      throw e;
    }
    if (lesson.fileKey) await this.safeUnlink(lesson.fileKey); // xóa file cũ

    return { lessonId, fileName, size: file.size };
  }

  async removeLessonFile(user: AuthUser, lessonId: number) {
    await this.ownership.assertOwnsLesson(user, lessonId);
    const lesson = await this.prisma.lesson.findUniqueOrThrow({
      where: { id: lessonId },
      select: { fileKey: true },
    });
    if (!lesson.fileKey) throw new NotFoundException('Bài học chưa có file');

    await this.prisma.lesson.update({
      where: { id: lessonId },
      data: { fileKey: null, fileName: null },
    });
    await this.safeUnlink(lesson.fileKey);
    return { message: 'Đã xóa file đính kèm' };
  }

<<<<<<< HEAD
  // Tải file hoặc stream video: giảng viên/admin chủ khóa được xem cả bài nháp; học viên xem bài đã xuất bản
  async openLessonFile(lessonId: number, user: AuthUser | null) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
=======
  // Tải file: cùng quy tắc xem bài học (bài xem thử ai cũng tải được, còn lại phải có quyền)
  async openLessonFile(lessonId: number, user: AuthUser | null) {
    const lesson = await this.prisma.lesson.findFirst({
      where: {
        id: lessonId,
        status: 'PUBLISHED',
        chapter: { status: 'PUBLISHED', course: { isActive: true } },
      },
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
      select: {
        fileKey: true,
        fileName: true,
        isPreview: true,
<<<<<<< HEAD
        status: true,
        chapter: {
          select: {
            status: true,
            courseId: true,
            course: { select: { isActive: true, instructorId: true } },
          },
        },
=======
        chapter: { select: { courseId: true } },
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
      },
    });
    if (!lesson || !lesson.fileKey || !lesson.fileName) {
      throw new NotFoundException('Bài học không có file đính kèm');
    }

<<<<<<< HEAD
    const isOwnerOrAdmin =
      !!user &&
      (user.role === 'ADMIN' ||
        (user.role === 'INSTRUCTOR' && lesson.chapter.course.instructorId === user.id));

    if (!isOwnerOrAdmin) {
      if (
        lesson.status !== 'PUBLISHED' ||
        lesson.chapter.status !== 'PUBLISHED' ||
        !lesson.chapter.course.isActive
      ) {
        throw new NotFoundException('Bài học không có file đính kèm');
      }
      if (!lesson.isPreview) {
        if (!user) throw new UnauthorizedException('Vui lòng đăng nhập để tải tài liệu');
        if (!(await this.access.canAccessCourse(user, lesson.chapter.courseId))) {
          throw new ForbiddenException('Bạn chưa đăng ký khóa học này');
        }
=======
    if (!lesson.isPreview) {
      if (!user) throw new UnauthorizedException('Vui lòng đăng nhập để tải tài liệu');
      if (!(await this.access.canAccessCourse(user, lesson.chapter.courseId))) {
        throw new ForbiddenException('Bạn chưa đăng ký khóa học này');
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
      }
    }

    if (!KEY_REGEX.test(lesson.fileKey)) throw new NotFoundException('File không hợp lệ');
    const path = join(STORAGE_DIR, lesson.fileKey);
<<<<<<< HEAD
    let fileSize: number;
    try {
      await access(path);
      fileSize = (await stat(path)).size;
=======
    try {
      await access(path);
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
    } catch {
      throw new NotFoundException('File không còn tồn tại');
    }

    const ext = extname(lesson.fileKey).slice(1);
<<<<<<< HEAD
    const isVideo = ext === 'mp4' || ext === 'webm';
    return {
      path,
      fileSize,
      isVideo,
      stream: createReadStream(path),
      contentType: LESSON_FILE_TYPES[ext].contentType,
=======
    return {
      stream: createReadStream(path),
      contentType: DOC_TYPES[ext].contentType,
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
      fileName: lesson.fileName,
    };
  }
}