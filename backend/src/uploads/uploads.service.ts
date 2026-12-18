import {
  BadRequestException, ForbiddenException, Injectable, NotFoundException,
  OnModuleInit, UnauthorizedException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { createReadStream } from 'fs';
import { access, mkdir, stat, unlink, writeFile } from 'fs/promises';
import { extname, join } from 'path';
import { PrismaService } from '../prisma/prisma.service.js';
import { OwnershipService } from '../ownership/ownership.service.js';
import { AccessService } from '../access/access.service.js';
import type { AuthUser } from '../common/types/auth-user.js';
import { DOC_TYPES, VIDEO_TYPES, LESSON_FILE_TYPES, cleanFileName, validateUpload } from './file-validator.js';
import type {} from 'multer';

const STORAGE_DIR = join(process.cwd(), 'storage', 'lesson-files');
// Tên file lưu trên đĩa luôn có dạng này (do server tạo), kiểm tra lại trước khi đọc
const KEY_REGEX = /^[0-9a-f-]{36}\.(pdf|docx|pptx|mp4|webm)$/;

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
    if (lesson.type !== 'DOCUMENT' && lesson.type !== 'VIDEO') {
      throw new BadRequestException('Chỉ bài học dạng VIDEO hoặc DOCUMENT mới đính kèm được file');
    }

    if (lesson.type === 'DOCUMENT' && file.size > 20 * 1024 * 1024) {
      throw new BadRequestException('File tài liệu tối đa 20MB');
    }

    const allowedTypes = lesson.type === 'VIDEO' ? VIDEO_TYPES : DOC_TYPES;
    const ext = validateUpload(file, allowedTypes);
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

  // Tải file hoặc stream video: giảng viên/admin chủ khóa được xem cả bài nháp; học viên xem bài đã xuất bản
  async openLessonFile(lessonId: number, user: AuthUser | null) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      select: {
        fileKey: true,
        fileName: true,
        isPreview: true,
        status: true,
        chapter: {
          select: {
            status: true,
            courseId: true,
            course: { select: { isActive: true, instructorId: true } },
          },
        },
      },
    });
    if (!lesson || !lesson.fileKey || !lesson.fileName) {
      throw new NotFoundException('Bài học không có file đính kèm');
    }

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
      }
    }

    if (!KEY_REGEX.test(lesson.fileKey)) throw new NotFoundException('File không hợp lệ');
    const path = join(STORAGE_DIR, lesson.fileKey);
    let fileSize: number;
    try {
      await access(path);
      fileSize = (await stat(path)).size;
    } catch {
      throw new NotFoundException('File không còn tồn tại');
    }

    const ext = extname(lesson.fileKey).slice(1);
    const isVideo = ext === 'mp4' || ext === 'webm';
    return {
      path,
      fileSize,
      isVideo,
      stream: createReadStream(path),
      contentType: LESSON_FILE_TYPES[ext].contentType,
      fileName: lesson.fileName,
    };
  }
}