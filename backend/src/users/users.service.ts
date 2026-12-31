import {
  BadRequestException,
  Injectable,
  BadGatewayException,
  HttpException,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import { createReadStream } from 'fs';
import { access, mkdir, unlink, writeFile } from 'fs/promises';
import { extname, join } from 'path';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { CloudinaryService } from '../cloudinary/cloudinary.service.js';
import { IMAGE_TYPES, validateUpload } from '../uploads/file-validator.js';

const AVATAR_DIR = join(process.cwd(), 'storage', 'avatars');
const LOCAL_AVATAR_PREFIX = '/api/users/avatars/';
const AVATAR_KEY_REGEX = /^user-\d+-[0-9a-f-]{36}\.(jpg|png|webp)$/;
const AVATAR_MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

// Chỉ chọn trường an toàn, KHÔNG bao giờ có passwordHash
const ME_SELECT = {
  id: true,
  email: true,
  username: true,
  fullName: true,
  avatarUrl: true,
  bio: true,
  createdAt: true,
  role: { select: { name: true } },
} as const;

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService, private readonly cloud: CloudinaryService) { }
  private readonly logger = new Logger(UsersService.name);

  async onModuleInit() {
    await mkdir(AVATAR_DIR, { recursive: true });
  }

  private extractLocalKey(avatarUrl?: string | null): string | null {
    if (!avatarUrl || !avatarUrl.startsWith(LOCAL_AVATAR_PREFIX)) return null;
    const key = avatarUrl.slice(LOCAL_AVATAR_PREFIX.length);
    return AVATAR_KEY_REGEX.test(key) ? key : null;
  }

  private async safeUnlinkLocal(key: string) {
    if (!AVATAR_KEY_REGEX.test(key)) return;
    await unlink(join(AVATAR_DIR, key)).catch(() => undefined);
  }

  getMe(userId: number) {
    return this.prisma.user.findUniqueOrThrow({ where: { id: userId }, select: ME_SELECT });
  }

  updateMe(userId: number, dto: UpdateProfileDto) {
    // Trường undefined sẽ được Prisma bỏ qua, chỉ cập nhật cái gửi lên
    return this.prisma.user.update({
      where: { id: userId },
      data: { fullName: dto.fullName, bio: dto.bio },
      select: ME_SELECT,
    });
  }

  async changePassword(userId: number, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    if (!(await bcrypt.compare(dto.currentPassword, user.passwordHash))) {
      throw new BadRequestException('Mật khẩu hiện tại không đúng');
    }
    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException('Mật khẩu mới phải khác mật khẩu hiện tại');
    }
    const passwordHash = await bcrypt.hash(dto.newPassword, 12);
    await this.prisma.$transaction([
      this.prisma.user.update({ where: { id: userId }, data: { passwordHash } }),
      this.prisma.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);
    return { message: 'Đổi mật khẩu thành công' };
  }

  async setAvatar(userId: number, file?: Express.Multer.File) {
    const ext = validateUpload(file, IMAGE_TYPES);
    const current = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { avatarUrl: true },
    });
    const oldLocalKey = this.extractLocalKey(current.avatarUrl);

    let url: string;
    let newLocalKey: string | null = null;

    if (this.cloud.isConfigured()) {
      try {
        url = await this.cloud.uploadAvatar(file!.buffer, userId);
      } catch (e) {
        if (e instanceof HttpException) throw e;
        this.logger.error('Upload avatar thất bại', e instanceof Error ? e.stack : JSON.stringify(e));
        throw new BadGatewayException('Không tải được ảnh lên, vui lòng thử lại');
      }
    } else {
      await mkdir(AVATAR_DIR, { recursive: true });
      newLocalKey = `user-${userId}-${randomUUID()}.${ext}`;
      await writeFile(join(AVATAR_DIR, newLocalKey), file!.buffer, { flag: 'wx' });
      url = `${LOCAL_AVATAR_PREFIX}${newLocalKey}`;
    }

    try {
      await this.prisma.user.update({ where: { id: userId }, data: { avatarUrl: url } });
    } catch (e) {
      if (newLocalKey) await this.safeUnlinkLocal(newLocalKey);
      throw e;
    }

    if (oldLocalKey) await this.safeUnlinkLocal(oldLocalKey);
    return { avatarUrl: url };
  }

  async removeAvatar(userId: number) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { avatarUrl: true },
    });
    if (!user.avatarUrl) throw new NotFoundException('Bạn chưa có ảnh đại diện');

    const localKey = this.extractLocalKey(user.avatarUrl);
    if (localKey) {
      await this.safeUnlinkLocal(localKey);
    } else if (this.cloud.isConfigured()) {
      try {
        await this.cloud.deleteAvatar(userId);
      } catch (e) {
        if (e instanceof HttpException) throw e;
        this.logger.error('Xóa ảnh trên Cloudinary thất bại', e instanceof Error ? e.stack : JSON.stringify(e));
      }
    }

    await this.prisma.user.update({ where: { id: userId }, data: { avatarUrl: null } });
    return { message: 'Đã xóa ảnh đại diện' };
  }

  async openAvatar(key: string) {
    if (!AVATAR_KEY_REGEX.test(key)) throw new NotFoundException('Không tìm thấy ảnh đại diện');
    const filePath = join(AVATAR_DIR, key);
    try {
      await access(filePath);
    } catch {
      throw new NotFoundException('Không tìm thấy ảnh đại diện');
    }
    const ext = extname(key).slice(1).toLowerCase();
    return {
      stream: createReadStream(filePath),
      contentType: AVATAR_MIME[ext] || 'image/jpeg',
    };
  }
}