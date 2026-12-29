import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import * as crypto from 'crypto';
import { createPrismaMock } from '../../test/helpers/mock-prisma.js';

const { bcryptMocks, verifyIdTokenMock } = vi.hoisted(() => {
  const hash = vi.fn().mockResolvedValue('hashed-value');
  const hashSync = vi.fn().mockReturnValue('dummy-hash');
  const compare = vi.fn().mockResolvedValue(true);
  const verifyIdToken = vi.fn();
  return { bcryptMocks: { hash, hashSync, compare }, verifyIdTokenMock: verifyIdToken };
});

vi.mock('bcrypt', () => ({
  hash: bcryptMocks.hash,
  hashSync: bcryptMocks.hashSync,
  compare: bcryptMocks.compare,
  default: bcryptMocks,
}));

vi.mock('google-auth-library', () => ({
  OAuth2Client: class {
    verifyIdToken = verifyIdTokenMock;
  },
}));

import { AuthService } from './auth.service.js';

const sha256 = (value: string) => crypto.createHash('sha256').update(value).digest('hex');

describe('AuthService', () => {
  let prisma: ReturnType<typeof createPrismaMock>;
  let audit: { log: ReturnType<typeof vi.fn> };
  let mail: { sendCode: ReturnType<typeof vi.fn> };
  let jwt: { signAsync: ReturnType<typeof vi.fn> };
  let config: { getOrThrow: ReturnType<typeof vi.fn>; get: ReturnType<typeof vi.fn> };
  let service: AuthService;

  beforeEach(() => {
    prisma = createPrismaMock();
    audit = { log: vi.fn().mockResolvedValue(undefined) };
    mail = { sendCode: vi.fn().mockResolvedValue(undefined) };
    jwt = { signAsync: vi.fn().mockResolvedValue('access-jwt-token') };
    config = {
      getOrThrow: vi.fn((key: string) => (key === 'JWT_ACCESS_SECRET' ? 'jwt-secret' : undefined)),
      get: vi.fn((key: string) => (key === 'GOOGLE_CLIENT_ID' ? 'google-client-id' : undefined)),
    };
    bcryptMocks.hash.mockResolvedValue('hashed-pw');
    bcryptMocks.hashSync.mockReturnValue('dummy-hash');
    bcryptMocks.compare.mockResolvedValue(true);

    service = new AuthService(
      audit as any,
      prisma as any,
      mail as any,
      jwt as any,
      config as any,
    );
  });

  describe('register', () => {
    const dto = {
      email: '  Test@Example.COM  ',
      username: '  test_user  ',
      fullName: 'Test User',
      password: 'Password1!',
    };

    it('creates a normalized student account and sends verification code', async () => {
      prisma.user.findMany.mockResolvedValue([]);
      prisma.setting.findFirstOrThrow.mockResolvedValue({ id: 2 });
      prisma.user.create.mockResolvedValue({ id: 10, email: 'test@example.com' });
      prisma.authToken.updateMany.mockResolvedValue({ count: 0 });
      prisma.authToken.create.mockResolvedValue({ id: 1 });

      const res = await service.register(dto);

      expect(res.message).toContain('xác thực');
      expect(prisma.user.create).toHaveBeenCalledWith({
        data: {
          email: 'test@example.com',
          username: 'test_user',
          fullName: 'Test User',
          passwordHash: 'hashed-pw',
          roleId: 2,
        },
      });
      expect(mail.sendCode).toHaveBeenCalledWith(
        'test@example.com',
        'Mã xác thực',
        expect.stringMatching(/^\d{6}$/),
      );
    });

    it('throws ConflictException when email or username belongs to a verified user', async () => {
      prisma.user.findMany.mockResolvedValue([
        {
          id: 5,
          email: 'test@example.com',
          username: 'other',
          emailVerified: true,
          _count: { courses: 0, classes: 0, enrollments: 0, classStudents: 0, posts: 0 },
        },
      ]);

      await expect(service.register(dto)).rejects.toThrow(ConflictException);
    });

    it('throws ConflictException when unverified user already has related data', async () => {
      prisma.user.findMany.mockResolvedValue([
        {
          id: 5,
          email: 'other@example.com',
          username: 'test_user',
          emailVerified: false,
          _count: { courses: 0, classes: 0, enrollments: 1, classStudents: 0, posts: 0 },
        },
      ]);

      await expect(service.register(dto)).rejects.toThrow(ConflictException);
    });

    it('cleans up stale unverified users before creating the new account', async () => {
      prisma.user.findMany.mockResolvedValue([
        {
          id: 55,
          email: 'test@example.com',
          username: 'old_name',
          emailVerified: false,
          _count: { courses: 0, classes: 0, enrollments: 0, classStudents: 0, posts: 0 },
        },
      ]);
      prisma.setting.findFirstOrThrow.mockResolvedValue({ id: 2 });
      prisma.auditLog.updateMany.mockResolvedValue({ count: 1 });
      prisma.user.deleteMany.mockResolvedValue({ count: 1 });
      prisma.user.create.mockResolvedValue({ id: 56, email: 'test@example.com' });
      prisma.authToken.updateMany.mockResolvedValue({ count: 0 });
      prisma.authToken.create.mockResolvedValue({ id: 1 });

      await service.register(dto);

      expect(prisma.auditLog.updateMany).toHaveBeenCalledWith({
        where: { userId: { in: [55] } },
        data: { userId: null },
      });
      expect(prisma.user.deleteMany).toHaveBeenCalledWith({
        where: { id: { in: [55] }, emailVerified: false },
      });
    });

    it('deletes newly created user if sending verification mail fails', async () => {
      prisma.user.findMany.mockResolvedValue([]);
      prisma.setting.findFirstOrThrow.mockResolvedValue({ id: 2 });
      prisma.user.create.mockResolvedValue({ id: 77, email: 'test@example.com' });
      prisma.authToken.updateMany.mockResolvedValue({ count: 0 });
      prisma.authToken.create.mockResolvedValue({ id: 1 });
      mail.sendCode.mockRejectedValue(new ServiceUnavailableException('smtp down'));
      prisma.user.delete.mockResolvedValue({ id: 77 });

      await expect(service.register(dto)).rejects.toThrow(ServiceUnavailableException);
      expect(prisma.user.delete).toHaveBeenCalledWith({ where: { id: 77 } });
    });
  });

  describe('verifyEmail', () => {
    it('throws BadRequestException for unknown email', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      await expect(service.verifyEmail({ email: 'no@x.com', code: '123456' })).rejects.toThrow(
        BadRequestException,
      );
    });

    it('short-circuits when already verified', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 1, emailVerified: true });
      await expect(service.verifyEmail({ email: 'ok@x.com', code: '000000' })).resolves.toEqual({
        message: 'Email đã được xác thực',
      });
      expect(prisma.authToken.findFirst).not.toHaveBeenCalled();
    });

    it('rejects missing, expired, or exhausted tokens', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 1, emailVerified: false });

      prisma.authToken.findFirst.mockResolvedValueOnce(null);
      await expect(service.verifyEmail({ email: 'a@x.com', code: '123456' })).rejects.toThrow(
        BadRequestException,
      );

      prisma.authToken.findFirst.mockResolvedValueOnce({
        id: 2,
        codeHash: sha256('123456'),
        attempts: 0,
        expiresAt: new Date(Date.now() - 1000),
      });
      await expect(service.verifyEmail({ email: 'a@x.com', code: '123456' })).rejects.toThrow(
        BadRequestException,
      );

      prisma.authToken.findFirst.mockResolvedValueOnce({
        id: 3,
        codeHash: sha256('123456'),
        attempts: 5,
        expiresAt: new Date(Date.now() + 60_000),
      });
      await expect(service.verifyEmail({ email: 'a@x.com', code: '123456' })).rejects.toThrow(
        BadRequestException,
      );
    });

    it('increments attempts on wrong code', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 1, emailVerified: false });
      prisma.authToken.findFirst.mockResolvedValue({
        id: 9,
        codeHash: sha256('654321'),
        attempts: 1,
        expiresAt: new Date(Date.now() + 60_000),
      });

      await expect(service.verifyEmail({ email: 'a@x.com', code: '111111' })).rejects.toThrow(
        BadRequestException,
      );
      expect(prisma.authToken.update).toHaveBeenCalledWith({
        where: { id: 9 },
        data: { attempts: { increment: 1 } },
      });
    });

    it('marks token used and verifies user on matching code', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 1, emailVerified: false });
      prisma.authToken.findFirst.mockResolvedValue({
        id: 9,
        codeHash: sha256('123456'),
        attempts: 0,
        expiresAt: new Date(Date.now() + 60_000),
      });
      prisma.authToken.update.mockResolvedValue({});
      prisma.user.update.mockResolvedValue({});

      const res = await service.verifyEmail({ email: 'A@X.com', code: '123456' });

      expect(res.message).toContain('thành công');
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { emailVerified: true },
      });
    });
  });

  describe('resendCode', () => {
    it('sends code only when user exists and is unverified', async () => {
      prisma.user.findUnique.mockResolvedValueOnce(null);
      await service.resendCode({ email: 'missing@x.com' });
      expect(mail.sendCode).not.toHaveBeenCalled();

      prisma.user.findUnique.mockResolvedValueOnce({ id: 1, email: 'v@x.com', emailVerified: true });
      await service.resendCode({ email: 'v@x.com' });
      expect(mail.sendCode).not.toHaveBeenCalled();

      prisma.user.findUnique.mockResolvedValueOnce({ id: 2, email: 'u@x.com', emailVerified: false });
      prisma.authToken.updateMany.mockResolvedValue({ count: 0 });
      prisma.authToken.create.mockResolvedValue({});
      await service.resendCode({ email: 'U@X.com' });
      expect(mail.sendCode).toHaveBeenCalledTimes(1);
    });
  });

  describe('login', () => {
    it('runs bcrypt against dummyHash and logs UNKNOWN_USER when user not found', async () => {
      prisma.user.findFirst.mockResolvedValue(null);
      bcryptMocks.compare.mockResolvedValue(false);

      await expect(
        service.login({ identifier: 'ghost@x.com', password: 'pw' }, '1.2.3.4'),
      ).rejects.toThrow(UnauthorizedException);

      expect(bcryptMocks.compare).toHaveBeenCalledWith('pw', 'dummy-hash');
      expect(audit.log).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: null,
          action: 'LOGIN_FAILED',
          metadata: { reason: 'UNKNOWN_USER' },
        }),
      );
    });

    it('logs BAD_PASSWORD and throws UnauthorizedException on wrong password', async () => {
      prisma.user.findFirst.mockResolvedValue({
        id: 1,
        email: 'a@x.com',
        passwordHash: 'real-hash',
        isActive: true,
        emailVerified: true,
        role: { name: 'STUDENT' },
      });
      bcryptMocks.compare.mockResolvedValue(false);

      await expect(service.login({ identifier: 'a@x.com', password: 'wrong' })).rejects.toThrow(
        UnauthorizedException,
      );
      expect(audit.log).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 1,
          action: 'LOGIN_FAILED',
          metadata: { reason: 'BAD_PASSWORD' },
        }),
      );
    });

    it('throws ForbiddenException for inactive or unverified accounts', async () => {
      prisma.user.findFirst.mockResolvedValueOnce({
        id: 2,
        passwordHash: 'h',
        isActive: false,
        emailVerified: true,
        role: { name: 'STUDENT' },
      });
      await expect(service.login({ identifier: 'a', password: 'pw' })).rejects.toThrow(
        ForbiddenException,
      );
      expect(audit.log).toHaveBeenCalledWith(
        expect.objectContaining({ userId: 2, metadata: { reason: 'INACTIVE' } }),
      );

      prisma.user.findFirst.mockResolvedValueOnce({
        id: 3,
        passwordHash: 'h',
        isActive: true,
        emailVerified: false,
        role: { name: 'STUDENT' },
      });
      await expect(service.login({ identifier: 'b', password: 'pw' })).rejects.toThrow(
        ForbiddenException,
      );
      expect(audit.log).toHaveBeenCalledWith(
        expect.objectContaining({ userId: 3, metadata: { reason: 'UNVERIFIED' } }),
      );
    });

    it('issues tokens without LOGIN_SUCCESS audit for STUDENT, and with audit for INSTRUCTOR', async () => {
      prisma.refreshToken.create.mockResolvedValue({});

      prisma.user.findFirst.mockResolvedValueOnce({
        id: 1,
        email: 's@x.com',
        fullName: 'Stu',
        passwordHash: 'h',
        isActive: true,
        emailVerified: true,
        role: { name: 'STUDENT' },
      });
      const stuRes = await service.login({ identifier: 's@x.com', password: 'pw' });
      expect(stuRes.access).toBe('access-jwt-token');
      expect(stuRes.refresh).toMatch(/^[0-9a-f]{96}$/);
      expect(audit.log).not.toHaveBeenCalled();

      prisma.user.findFirst.mockResolvedValueOnce({
        id: 2,
        email: 'i@x.com',
        fullName: 'Inst',
        passwordHash: 'h',
        isActive: true,
        emailVerified: true,
        role: { name: 'INSTRUCTOR' },
      });
      await service.login({ identifier: 'i@x.com', password: 'pw' }, '10.0.0.2');
      expect(audit.log).toHaveBeenCalledWith(
        expect.objectContaining({ userId: 2, action: 'LOGIN_SUCCESS', ip: '10.0.0.2' }),
      );
    });
  });

  describe('googleLogin', () => {
    it('throws ServiceUnavailableException when GOOGLE_CLIENT_ID is missing', async () => {
      config.get.mockReturnValue(undefined);
      await expect(service.googleLogin('cred')).rejects.toThrow(ServiceUnavailableException);
    });

    it('throws UnauthorizedException when token verification fails or email unverified', async () => {
      verifyIdTokenMock.mockRejectedValueOnce(new Error('bad token'));
      await expect(service.googleLogin('bad')).rejects.toThrow(UnauthorizedException);

      verifyIdTokenMock.mockResolvedValueOnce({
        getPayload: () => ({ email: 'a@x.com', email_verified: false }),
      });
      await expect(service.googleLogin('unv')).rejects.toThrow(UnauthorizedException);
    });

    it('throws ForbiddenException when existing Google user is inactive', async () => {
      verifyIdTokenMock.mockResolvedValue({
        getPayload: () => ({ email: 'a@x.com', email_verified: true, name: 'A' }),
      });
      prisma.user.findUnique.mockResolvedValue({
        id: 1,
        email: 'a@x.com',
        isActive: false,
        emailVerified: true,
        role: { name: 'STUDENT' },
      });

      await expect(service.googleLogin('cred', '9.9.9.9')).rejects.toThrow(ForbiddenException);
      expect(audit.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'LOGIN_FAILED',
          metadata: { provider: 'GOOGLE', reason: 'INACTIVE' },
        }),
      );
    });

    it('verifies existing unverified user, rotates passwordHash, revokes tokens, and only keeps https picture', async () => {
      verifyIdTokenMock.mockResolvedValue({
        getPayload: () => ({
          email: 'a@x.com',
          email_verified: true,
          picture: 'https://lh3.googleusercontent.com/pic.png',
        }),
      });
      prisma.user.findUnique.mockResolvedValue({
        id: 4,
        email: 'a@x.com',
        isActive: true,
        emailVerified: false,
        avatarUrl: null,
        role: { name: 'INSTRUCTOR' },
      });
      prisma.user.update.mockResolvedValue({
        id: 4,
        email: 'a@x.com',
        isActive: true,
        emailVerified: true,
        avatarUrl: 'https://lh3.googleusercontent.com/pic.png',
        role: { name: 'INSTRUCTOR' },
      });
      prisma.authToken.updateMany.mockResolvedValue({});
      prisma.refreshToken.updateMany.mockResolvedValue({});
      prisma.refreshToken.create.mockResolvedValue({});

      const res = await service.googleLogin('cred');

      expect(res.access).toBe('access-jwt-token');
      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 4 },
          data: expect.objectContaining({
            emailVerified: true,
            passwordHash: 'hashed-pw',
            avatarUrl: 'https://lh3.googleusercontent.com/pic.png',
          }),
        }),
      );
      expect(prisma.authToken.updateMany).toHaveBeenCalled();
      expect(prisma.refreshToken.updateMany).toHaveBeenCalled();
      expect(audit.log).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 4,
          action: 'LOGIN_SUCCESS',
          metadata: { provider: 'GOOGLE' },
        }),
      );
    });

    it('creates a new STUDENT user with fallback username when email does not exist', async () => {
      verifyIdTokenMock.mockResolvedValue({
        getPayload: () => ({
          email: 'newbie@gmail.com',
          email_verified: true,
          name: 'New Bie',
          picture: 'http://insecure.example.com/pic.png',
        }),
      });
      prisma.user.findUnique
        .mockResolvedValueOnce(null) // email lookup
        .mockResolvedValue({ id: 99 }); // username collisions -> force fallback u_<hex>
      prisma.setting.findFirstOrThrow.mockResolvedValue({ id: 3 });
      prisma.user.create.mockResolvedValue({
        id: 50,
        email: 'newbie@gmail.com',
        fullName: 'New Bie',
        avatarUrl: null,
        role: { name: 'STUDENT' },
      });
      prisma.refreshToken.create.mockResolvedValue({});

      const res = await service.googleLogin('cred');

      expect(res.user.email).toBe('newbie@gmail.com');
      expect(prisma.user.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            email: 'newbie@gmail.com',
            username: expect.stringMatching(/^u_[0-9a-f]{12}$/),
            avatarUrl: null,
            emailVerified: true,
            isActive: true,
          }),
        }),
      );
    });
  });

  describe('refresh & logout', () => {
    it('rejects missing, unknown, revoked, expired, inactive, or raced refresh tokens', async () => {
      await expect(service.refresh(undefined)).rejects.toThrow(UnauthorizedException);

      prisma.refreshToken.findUnique.mockResolvedValueOnce(null);
      await expect(service.refresh('tok')).rejects.toThrow(UnauthorizedException);

      prisma.refreshToken.findUnique.mockResolvedValueOnce({
        id: 1,
        revokedAt: new Date(),
        expiresAt: new Date(Date.now() + 10_000),
        user: { isActive: true },
      });
      await expect(service.refresh('tok')).rejects.toThrow(UnauthorizedException);

      prisma.refreshToken.findUnique.mockResolvedValueOnce({
        id: 1,
        revokedAt: null,
        expiresAt: new Date(Date.now() - 10_000),
        user: { isActive: true },
      });
      await expect(service.refresh('tok')).rejects.toThrow(UnauthorizedException);

      prisma.refreshToken.findUnique.mockResolvedValueOnce({
        id: 1,
        revokedAt: null,
        expiresAt: new Date(Date.now() + 10_000),
        user: { isActive: false },
      });
      await expect(service.refresh('tok')).rejects.toThrow(UnauthorizedException);

      prisma.refreshToken.findUnique.mockResolvedValueOnce({
        id: 1,
        revokedAt: null,
        expiresAt: new Date(Date.now() + 10_000),
        user: { id: 1, email: 'a@x.com', isActive: true, role: { name: 'STUDENT' } },
      });
      prisma.refreshToken.updateMany.mockResolvedValueOnce({ count: 0 });
      await expect(service.refresh('tok')).rejects.toThrow(UnauthorizedException);
    });

    it('rotates valid refresh token', async () => {
      prisma.refreshToken.findUnique.mockResolvedValue({
        id: 1,
        revokedAt: null,
        expiresAt: new Date(Date.now() + 60_000),
        user: { id: 1, email: 'a@x.com', isActive: true, role: { name: 'STUDENT' } },
      });
      prisma.refreshToken.updateMany.mockResolvedValue({ count: 1 });
      prisma.refreshToken.create.mockResolvedValue({});

      const res = await service.refresh('valid-token');
      expect(res.access).toBe('access-jwt-token');
      expect(res.refresh).toBeTruthy();
    });

    it('logout is a no-op without token and revokes hashed token when provided', async () => {
      await service.logout(undefined);
      expect(prisma.refreshToken.updateMany).not.toHaveBeenCalled();

      prisma.refreshToken.updateMany.mockResolvedValue({ count: 1 });
      await service.logout('abc');
      expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith({
        where: { tokenHash: sha256('abc'), revokedAt: null },
        data: { revokedAt: expect.any(Date) },
      });
    });
  });

  describe('forgotPassword & resetPassword', () => {
    it('forgotPassword sends reset code only for active users', async () => {
      prisma.user.findUnique.mockResolvedValueOnce(null);
      await service.forgotPassword({ email: 'no@x.com' });
      expect(mail.sendCode).not.toHaveBeenCalled();

      prisma.user.findUnique.mockResolvedValueOnce({ id: 1, email: 'off@x.com', isActive: false });
      await service.forgotPassword({ email: 'off@x.com' });
      expect(mail.sendCode).not.toHaveBeenCalled();

      prisma.user.findUnique.mockResolvedValueOnce({ id: 2, email: 'ok@x.com', isActive: true });
      prisma.authToken.updateMany.mockResolvedValue({ count: 0 });
      prisma.authToken.create.mockResolvedValue({});
      await service.forgotPassword({ email: 'ok@x.com' });
      expect(mail.sendCode).toHaveBeenCalledWith(
        'ok@x.com',
        'Mã đặt lại mật khẩu',
        expect.stringMatching(/^\d{6}$/),
      );
    });

    it('resetPassword rejects missing/inactive user, invalid token, and wrong code', async () => {
      prisma.user.findUnique.mockResolvedValueOnce(null);
      await expect(
        service.resetPassword({ email: 'a@x.com', code: '123456', newPassword: 'New1!' }),
      ).rejects.toThrow(BadRequestException);

      prisma.user.findUnique.mockResolvedValueOnce({ id: 1, isActive: false });
      await expect(
        service.resetPassword({ email: 'a@x.com', code: '123456', newPassword: 'New1!' }),
      ).rejects.toThrow(BadRequestException);

      prisma.user.findUnique.mockResolvedValue({ id: 1, isActive: true });
      prisma.authToken.findFirst.mockResolvedValueOnce(null);
      await expect(
        service.resetPassword({ email: 'a@x.com', code: '123456', newPassword: 'New1!' }),
      ).rejects.toThrow(BadRequestException);

      prisma.authToken.findFirst.mockResolvedValueOnce({
        id: 10,
        codeHash: sha256('999999'),
        attempts: 0,
        expiresAt: new Date(Date.now() + 60_000),
      });
      await expect(
        service.resetPassword({ email: 'a@x.com', code: '123456', newPassword: 'New1!' }),
      ).rejects.toThrow(BadRequestException);
      expect(prisma.authToken.update).toHaveBeenCalledWith({
        where: { id: 10 },
        data: { attempts: { increment: 1 } },
      });
    });

    it('resetPassword updates password, consumes token, and revokes all refresh tokens', async () => {
      prisma.user.findUnique.mockResolvedValue({ id: 1, isActive: true });
      prisma.authToken.findFirst.mockResolvedValue({
        id: 10,
        codeHash: sha256('123456'),
        attempts: 0,
        expiresAt: new Date(Date.now() + 60_000),
      });
      prisma.authToken.update.mockResolvedValue({});
      prisma.user.update.mockResolvedValue({});
      prisma.refreshToken.updateMany.mockResolvedValue({});

      const res = await service.resetPassword({
        email: 'a@x.com',
        code: '123456',
        newPassword: 'NewPassword1!',
      });

      expect(res.message).toContain('thành công');
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { passwordHash: 'hashed-pw' },
      });
      expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith({
        where: { userId: 1, revokedAt: null },
        data: { revokedAt: expect.any(Date) },
      });
    });
  });
});
