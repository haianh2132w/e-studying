import { ForbiddenException } from '@nestjs/common';
import { CsrfGuard } from './csrf.guard.js';
import { createExecutionContext, createReflectorMock } from '../../../test/helpers/mock-context.js';

describe('CsrfGuard', () => {
  it.each(['GET', 'HEAD', 'OPTIONS'])('allows safe method %s without CSRF tokens', (method) => {
    const guard = new CsrfGuard(createReflectorMock(false));
    const ctx = createExecutionContext({ method, headers: {}, cookies: {} });

    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('allows write method when skipCsrf metadata is true', () => {
    const guard = new CsrfGuard(createReflectorMock(true));
    const ctx = createExecutionContext({ method: 'POST', headers: {}, cookies: {} });

    expect(guard.canActivate(ctx)).toBe(true);
  });

  it.each(['POST', 'PUT', 'PATCH', 'DELETE'])(
    'allows %s when x-csrf-token header matches csrf_token cookie',
    (method) => {
      const guard = new CsrfGuard(createReflectorMock(false));
      const ctx = createExecutionContext({
        method,
        headers: { 'x-csrf-token': 'abc-123' },
        cookies: { csrf_token: 'abc-123' },
      });

      expect(guard.canActivate(ctx)).toBe(true);
    },
  );

  it('throws ForbiddenException when header is missing', () => {
    const guard = new CsrfGuard(createReflectorMock(false));
    const ctx = createExecutionContext({
      method: 'POST',
      headers: {},
      cookies: { csrf_token: 'abc-123' },
    });

    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('throws ForbiddenException when cookie is missing', () => {
    const guard = new CsrfGuard(createReflectorMock(false));
    const ctx = createExecutionContext({
      method: 'PATCH',
      headers: { 'x-csrf-token': 'abc-123' },
      cookies: {},
    });

    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('throws ForbiddenException when header and cookie do not match', () => {
    const guard = new CsrfGuard(createReflectorMock(false));
    const ctx = createExecutionContext({
      method: 'DELETE',
      headers: { 'x-csrf-token': 'token-a' },
      cookies: { csrf_token: 'token-b' },
    });

    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });
});
