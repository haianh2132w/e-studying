import { UnauthorizedException } from '@nestjs/common';
import { JwtStrategy } from './jwt.strategy.js';
import { createPrismaMock } from '../../../test/helpers/mock-prisma.js';

describe('JwtStrategy', () => {
  const createConfig = (secret?: string) => ({
    getOrThrow: vi.fn((key: string) => {
      if (key === 'JWT_ACCESS_SECRET' && secret) return secret;
      throw new Error(`Missing ${key}`);
    }),
  });

  it('throws when JWT_ACCESS_SECRET is missing', () => {
    const prisma = createPrismaMock();
    expect(() => new JwtStrategy(prisma as any, createConfig(undefined) as any)).toThrow(
      'Missing JWT_ACCESS_SECRET',
    );
  });

  it('returns auth user payload for an active user', async () => {
    const prisma = createPrismaMock();
    prisma.user.findUnique.mockResolvedValue({
      id: 7,
      email: 'user@example.com',
      isActive: true,
      role: { name: 'INSTRUCTOR' },
    });
    const strategy = new JwtStrategy(prisma as any, createConfig('test-secret') as any);

    await expect(strategy.validate({ sub: 7 })).resolves.toEqual({
      id: 7,
      email: 'user@example.com',
      role: 'INSTRUCTOR',
    });
    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { id: 7 },
      include: { role: true },
    });
  });

  it('throws UnauthorizedException when user is missing or inactive', async () => {
    const prisma = createPrismaMock();
    const strategy = new JwtStrategy(prisma as any, createConfig('test-secret') as any);

    prisma.user.findUnique.mockResolvedValueOnce(null);
    await expect(strategy.validate({ sub: 99 })).rejects.toThrow(UnauthorizedException);

    prisma.user.findUnique.mockResolvedValueOnce({
      id: 8,
      email: 'off@example.com',
      isActive: false,
      role: { name: 'STUDENT' },
    });
    await expect(strategy.validate({ sub: 8 })).rejects.toThrow(UnauthorizedException);
  });
});
