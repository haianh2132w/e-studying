import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { createExecutionContext, createReflectorMock } from '../../../test/helpers/mock-context.js';

describe('JwtAuthGuard', () => {
  const sampleUser = { id: 1, email: 'a@b.com', role: 'STUDENT' };

  it('returns user when route is public and user exists', () => {
    const guard = new JwtAuthGuard(createReflectorMock(true));
    const ctx = createExecutionContext();

    expect(guard.handleRequest(null, sampleUser, null, ctx)).toEqual(sampleUser);
  });

  it('returns null when route is public and user is missing or error occurred', () => {
    const guard = new JwtAuthGuard(createReflectorMock(true));
    const ctx = createExecutionContext();

    expect(guard.handleRequest(null, undefined, null, ctx)).toBeNull();
    expect(guard.handleRequest(new Error('invalid'), null, null, ctx)).toBeNull();
  });

  it('returns user when route is protected and user is valid', () => {
    const guard = new JwtAuthGuard(createReflectorMock(false));
    const ctx = createExecutionContext();

    expect(guard.handleRequest(null, sampleUser, null, ctx)).toEqual(sampleUser);
  });

  it('throws UnauthorizedException when route is protected and user is missing', () => {
    const guard = new JwtAuthGuard(createReflectorMock(false));
    const ctx = createExecutionContext();

    expect(() => guard.handleRequest(null, null, null, ctx)).toThrow(UnauthorizedException);
  });

  it('rethrows provided error when route is protected', () => {
    const guard = new JwtAuthGuard(createReflectorMock(false));
    const ctx = createExecutionContext();
    const err = new ForbiddenException('custom');

    expect(() => guard.handleRequest(err, sampleUser, null, ctx)).toThrow(err);
  });
});
