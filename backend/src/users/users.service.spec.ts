import { BadGatewayException, BadRequestException, Logger, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

const { bcryptMocks, fsMocks, fsPromisesMocks } = vi.hoisted(() => {
  const hash = vi.fn().mockResolvedValue('new-hash');
  const compare = vi.fn().mockResolvedValue(true);
  return {
    bcryptMocks: { hash, compare },
    fsMocks: { createReadStream: vi.fn(() => 'avatar-stream') },
    fsPromisesMocks: {
      access: vi.fn(),
      mkdir: vi.fn(),
      unlink: vi.fn(),
      writeFile: vi.fn(),
    },
  };
});

vi.mock('bcrypt', () => ({
  hash: bcryptMocks.hash,
  compare: bcryptMocks.compare,
  default: bcryptMocks,
}));
vi.mock('fs', () => ({ createReadStream: fsMocks.createReadStream }));
vi.mock('fs/promises', () => fsPromisesMocks);

import { UsersService } from './users.service.js';

const JPG_BUF = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
const VALID_AVATAR_KEY = 'user-5-11111111-2222-3333-4444-555555555555.jpg';

describe('UsersService', () => {
  let prisma: ReturnType<typeof createPrismaMock>;
  let cloud: { isConfigured: ReturnType<typeof vi.fn>; uploadAvatar: ReturnType<typeof vi.fn>; deleteAvatar: ReturnType<typeof vi.fn> };
  let service: UsersService;

  beforeEach(() => {
    prisma = createPrismaMock();
    cloud = {
      isConfigured: vi.fn().mockReturnValue(false),
      uploadAvatar: vi.fn(),
      deleteAvatar: vi.fn(),
    };
    fsPromisesMocks.mkdir.mockResolvedValue(undefined);
    fsPromisesMocks.writeFile.mockResolvedValue(undefined);
    fsPromisesMocks.unlink.mockResolvedValue(undefined);
    fsPromisesMocks.access.mockResolvedValue(undefined);
    bcryptMocks.compare.mockResolvedValue(true);
    bcryptMocks.hash.mockResolvedValue('new-hash');
    service = new UsersService(prisma as any, cloud as any);
  });

  it('onModuleInit, getMe, and updateMe work cleanly', async () => {
    await service.onModuleInit();
    expect(fsPromisesMocks.mkdir).toHaveBeenCalled();

    prisma.user.findUniqueOrThrow.mockResolvedValue({ id: 5, email: 'u@x.com' });
    await expect(service.getMe(5)).resolves.toEqual({ id: 5, email: 'u@x.com' });

    prisma.user.update.mockResolvedValue({ id: 5, fullName: 'Updated' });
    await expect(service.updateMe(5, { fullName: 'Updated' })).resolves.toEqual({
      id: 5,
      fullName: 'Updated',
    });
  });

  describe('changePassword', () => {
    it('rejects wrong current password or identical new password', async () => {
      prisma.user.findUniqueOrThrow.mockResolvedValue({ passwordHash: 'old-hash' });

      bcryptMocks.compare.mockResolvedValueOnce(false);
      await expect(
        service.changePassword(5, { currentPassword: 'bad', newPassword: 'New1!' }),
      ).rejects.toThrow(BadRequestException);

      bcryptMocks.compare.mockResolvedValueOnce(true);
      await expect(
        service.changePassword(5, { currentPassword: 'Same1!', newPassword: 'Same1!' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('hashes new password and revokes refresh tokens in transaction', async () => {
      prisma.user.findUniqueOrThrow.mockResolvedValue({ passwordHash: 'old-hash' });
      prisma.user.update.mockResolvedValue({});
      prisma.refreshToken.updateMany.mockResolvedValue({});

      const res = await service.changePassword(5, {
        currentPassword: 'OldPassword1!',
        newPassword: 'NewPassword1!',
      });

      expect(res.message).toContain('thành công');
      expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith({
        where: { userId: 5, revokedAt: null },
        data: { revokedAt: expect.any(Date) },
      });
    });
  });

  describe('setAvatar', () => {
    const file = {
      originalname: 'pic.jpg',
      mimetype: 'image/jpeg',
      buffer: JPG_BUF,
      size: JPG_BUF.length,
    } as Express.Multer.File;

    it('rejects invalid image', async () => {
      await expect(service.setAvatar(5, undefined)).rejects.toThrow(BadRequestException);
    });

    it('uploads to Cloudinary when configured and handles HttpException vs unknown error', async () => {
      vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
      cloud.isConfigured.mockReturnValue(true);
      prisma.user.findUniqueOrThrow.mockResolvedValue({ avatarUrl: null });

      cloud.uploadAvatar.mockResolvedValueOnce('https://cdn.example/avatar.jpg');
      prisma.user.update.mockResolvedValueOnce({});
      await expect(service.setAvatar(5, file)).resolves.toEqual({
        avatarUrl: 'https://cdn.example/avatar.jpg',
      });

      cloud.uploadAvatar.mockRejectedValueOnce(new ServiceUnavailableException('down'));
      await expect(service.setAvatar(5, file)).rejects.toThrow(ServiceUnavailableException);

      cloud.uploadAvatar.mockRejectedValueOnce(new Error('network fail'));
      await expect(service.setAvatar(5, file)).rejects.toThrow(BadGatewayException);
    });

    it('falls back to local storage, cleans old local avatar, and rolls back on DB error', async () => {
      cloud.isConfigured.mockReturnValue(false);
      prisma.user.findUniqueOrThrow.mockResolvedValue({
        avatarUrl: `/api/users/avatars/${VALID_AVATAR_KEY}`,
      });
      prisma.user.update.mockResolvedValueOnce({});

      const res = await service.setAvatar(5, file);
      expect(res.avatarUrl).toMatch(/^\/api\/users\/avatars\/user-5-.*\.jpg$/);
      expect(fsPromisesMocks.writeFile).toHaveBeenCalledTimes(1);
      expect(fsPromisesMocks.unlink).toHaveBeenCalledWith(expect.stringContaining(VALID_AVATAR_KEY));

      prisma.user.update.mockRejectedValueOnce(new Error('DB fail'));
      await expect(service.setAvatar(5, file)).rejects.toThrow('DB fail');
      expect(fsPromisesMocks.unlink).toHaveBeenCalledTimes(2);
    });
  });

  describe('removeAvatar & openAvatar', () => {
    it('removeAvatar throws NotFoundException when no avatar set', async () => {
      prisma.user.findUniqueOrThrow.mockResolvedValue({ avatarUrl: null });
      await expect(service.removeAvatar(5)).rejects.toThrow(NotFoundException);
    });

    it('removeAvatar unlinks local avatar or deletes from Cloudinary', async () => {
      vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
      prisma.user.findUniqueOrThrow.mockResolvedValueOnce({
        avatarUrl: `/api/users/avatars/${VALID_AVATAR_KEY}`,
      });
      prisma.user.update.mockResolvedValue({});
      await service.removeAvatar(5);
      expect(fsPromisesMocks.unlink).toHaveBeenCalledTimes(1);

      cloud.isConfigured.mockReturnValue(true);
      prisma.user.findUniqueOrThrow.mockResolvedValueOnce({ avatarUrl: 'https://cdn/a.jpg' });
      cloud.deleteAvatar.mockRejectedValueOnce(new Error('timeout'));
      await expect(service.removeAvatar(5)).resolves.toEqual({ message: 'Đã xóa ảnh đại diện' });

      prisma.user.findUniqueOrThrow.mockResolvedValueOnce({ avatarUrl: 'https://cdn/a.jpg' });
      cloud.deleteAvatar.mockRejectedValueOnce(new ServiceUnavailableException('503'));
      await expect(service.removeAvatar(5)).rejects.toThrow(ServiceUnavailableException);
    });

    it('openAvatar validates key regex and file existence', async () => {
      await expect(service.openAvatar('../bad.jpg')).rejects.toThrow(NotFoundException);

      fsPromisesMocks.access.mockRejectedValueOnce(new Error('ENOENT'));
      await expect(service.openAvatar(VALID_AVATAR_KEY)).rejects.toThrow(NotFoundException);

      const res = await service.openAvatar(VALID_AVATAR_KEY);
      expect(res.contentType).toBe('image/jpeg');
      expect(res.stream).toBe('avatar-stream');
    });
  });
});
