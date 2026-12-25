import {
  Controller, Delete, Get, Headers, HttpCode, Param, ParseIntPipe, Post, Res, StreamableFile,
  UploadedFile, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { createReadStream } from 'fs';
import type { Response } from 'express';
import { memoryStorage } from 'multer';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Public } from '../common/decorators/public.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import type { AuthUser } from '../common/types/auth-user.js';
import { UploadsService } from './uploads.service.js';

@Controller()
export class UploadsController {
  constructor(private readonly uploads: UploadsService) {}

  @Roles('INSTRUCTOR', 'ADMIN')
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @Post('instructor/lessons/:id/file')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 100 * 1024 * 1024, files: 1 },
    }),
  )
  upload(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.uploads.attachLessonFile(user, id, file);
  }

  @Roles('INSTRUCTOR', 'ADMIN')
  @HttpCode(200)
  @Delete('instructor/lessons/:id/file')
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.uploads.removeLessonFile(user, id);
  }

  // @Public vì bài xem thử cho khách tải; quyền được kiểm tra thủ công trong service
  @Public()
  @Get('lessons/:id/file')
  async download(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: AuthUser | null,
    @Headers('range') range: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ) {
    const file = await this.uploads.openLessonFile(id, user);

    if (file.isVideo) {
      if (range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
        if (match) {
          const start = match[1] ? Number(match[1]) : 0;
          const end = match[2] ? Math.min(Number(match[2]), file.fileSize - 1) : file.fileSize - 1;
          if (start < file.fileSize && start <= end) {
            file.stream.destroy();
            res.status(206);
            res.set({
              'Content-Type': file.contentType,
              'Content-Range': `bytes ${start}-${end}/${file.fileSize}`,
              'Accept-Ranges': 'bytes',
              'Content-Length': String(end - start + 1),
              'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(file.fileName)}`,
              'Cache-Control': 'private, no-store',
              'X-Content-Type-Options': 'nosniff',
            });
            return new StreamableFile(createReadStream(file.path, { start, end }));
          }
        }
      }
      res.set({
        'Content-Type': file.contentType,
        'Content-Length': String(file.fileSize),
        'Accept-Ranges': 'bytes',
        'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(file.fileName)}`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      });
      return new StreamableFile(file.stream);
    }

    res.set({
      'Content-Type': file.contentType,
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(file.fileName)}`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    return new StreamableFile(file.stream);
  }
}