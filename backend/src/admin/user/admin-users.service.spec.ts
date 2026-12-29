import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { createPrismaMock } from '../../../test/helpers/mock-prisma.js';

const { bcryptMocks } = vi.hoisted(() => ({
  bcryptMocks: { hash: vi.fn().mockResolvedValue('hashed-pw') },
}));

vi.mock('bcrypt', () => ({
  hash: bcryptMocks.hash,
  default: bcryptMocks,
}));

import { AdminUsersService } from './admin-users.service.js';

describe('AdminUsersService', () => {
  const actor = { id: 1, email: 'admin@x.com', role: 'ADMIN' };
  let prisma: ReturnType<typeof createPrismaMock>;
  let audit: { log: ReturnType<typeof vi.fn> };
  let service: AdminUsersService;

  beforeEach(() => {
    prisma = createPrismaMock();
    audit = { log: vi.fn().mockResolvedValue(undefined) };
    bcryptMocks.hash.mockResolvedValue('hashed-pw');
    service = new AdminUsersService(prisma as any, audit as any);
  });

  it('list and getOne flatten role.name to role', async () => {
    prisma.user.findMany.mockResolvedValue([{ id: 2, email: 'u@x.com', role: { name: 'STUDENT' } }]);
    prisma.user.count.mockResolvedValue(1);

    const list = await service.list({ q: 'u', role: 'STUDENT', isActive: true, page: 1, limit: 10 });
    expect(list.items[0].role).toBe('STUDENT');

    prisma.user.findUnique.mockResolvedValueOnce(null);
    await expect(service.getOne(99)).rejects.toThrow(NotFoundException);

    prisma.user.findUnique.mockResolvedValueOnce({ id: 2, role: { name: 'INSTRUCTOR' } });
    await expect(service.getOne(2)).resolves.toEqual({ id: 2, role: 'INSTRUCTOR' });
  });

  it('create normalizes email, rejects duplicate or invalid role, and hashes password', async () => {
    prisma.user.findFirst.mockResolvedValueOnce({ email: 'new@x.com', username: 'other' });
    await expect(
      service.create({ email: '  NEW@x.com ', username: 'new_u', fullName: 'N', password: 'Pw1!', role: 'STUDENT' }),
    ).rejects.toThrow(ConflictException);

    prisma.user.findFirst.mockResolvedValueOnce(null);
    prisma.setting.findFirst.mockResolvedValueOnce(null);
    await expect(
      service.create({ email: 'new@x.com', username: 'new_u', fullName: 'N', password: 'Pw1!', role: 'STUDENT' }),
    ).rejects.toThrow(BadRequestException);

    prisma.user.findFirst.mockResolvedValueOnce(null);
    prisma.setting.findFirst.mockResolvedValueOnce({ id: 3 });
    prisma.user.create.mockResolvedValueOnce({ id: 10, email: 'new@x.com', role: { name: 'STUDENT' } });
    const created = await service.create({
      email: '  NEW@x.com ',
      username: 'new_u',
      fullName: 'N',
      password: 'Pw1!',
      role: 'STUDENT',
    });
    expect(created.role).toBe('STUDENT');
    expect(bcryptMocks.hash).toHaveBeenCalledWith('Pw1!', 12);
    expect(prisma.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ email: 'new@x.com', emailVerified: true, passwordHash: 'hashed-pw' }),
      }),
    );
  });

  it('update blocks self-role-change and logs USER_ROLE_CHANGED only when role changes', async () => {
    prisma.user.findUnique.mockResolvedValueOnce({ id: 1, email: 'admin@x.com', username: 'admin', role: { name: 'ADMIN' } });
    await expect(service.update(actor, 1, { role: 'STUDENT' })).rejects.toThrow(BadRequestException);

    prisma.user.findUnique.mockResolvedValueOnce({ id: 2, email: 'u@x.com', username: 'u', role: { name: 'STUDENT' } });
    prisma.setting.findFirst.mockResolvedValueOnce({ id: 4 });
    prisma.user.update.mockResolvedValueOnce({ id: 2, email: 'u@x.com', username: 'u', role: { name: 'INSTRUCTOR' } });
    await service.update(actor, 2, { role: 'INSTRUCTOR' });
    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'USER_ROLE_CHANGED',
        metadata: { from: 'STUDENT', to: 'INSTRUCTOR' },
      }),
    );

    audit.log.mockClear();
    prisma.user.findUnique.mockResolvedValueOnce({ id: 2, email: 'u@x.com', username: 'u', role: { name: 'STUDENT' } });
    prisma.user.update.mockResolvedValueOnce({ id: 2, fullName: 'New Name', role: { name: 'STUDENT' } });
    await service.update(actor, 2, { fullName: 'New Name' });
    expect(audit.log).not.toHaveBeenCalled();
  });

  it('setStatus blocks self-deactivation, revokes refresh tokens when deactivating, and audits change', async () => {
    await expect(service.setStatus(actor, 1, { isActive: false })).rejects.toThrow(BadRequestException);

    prisma.user.findUnique
      .mockResolvedValueOnce({ id: 2, isActive: true, role: { name: 'STUDENT' } })
      .mockResolvedValueOnce({ id: 2, isActive: false, role: { name: 'STUDENT' } });
    prisma.user.update.mockResolvedValue({});
    prisma.refreshToken.updateMany.mockResolvedValue({});
    await service.setStatus(actor, 2, { isActive: false });
    expect(prisma.refreshToken.updateMany).toHaveBeenCalledWith({
      where: { userId: 2, revokedAt: null },
      data: { revokedAt: expect.any(Date) },
    });
    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'USER_STATUS_CHANGED', metadata: { isActive: false } }),
    );

    prisma.refreshToken.updateMany.mockClear();
    prisma.user.findUnique
      .mockResolvedValueOnce({ id: 2, isActive: false, role: { name: 'STUDENT' } })
      .mockResolvedValueOnce({ id: 2, isActive: true, role: { name: 'STUDENT' } });
    await service.setStatus(actor, 2, { isActive: true });
    expect(prisma.refreshToken.updateMany).not.toHaveBeenCalled();
  });
});
