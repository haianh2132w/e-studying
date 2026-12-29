import { RolesGuard } from './roles.guard.js';
import { createExecutionContext, createReflectorMock } from '../../../test/helpers/mock-context.js';

describe('RolesGuard', () => {
  it('returns true when no roles metadata is defined', () => {
    const guard = new RolesGuard(createReflectorMock(undefined));
    const ctx = createExecutionContext({});

    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('returns true when user role is included in allowed roles', () => {
    const guard = new RolesGuard(createReflectorMock(['ADMIN', 'INSTRUCTOR']));
    const ctx = createExecutionContext({ user: { id: 1, role: 'INSTRUCTOR' } });

    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('returns false when user is missing', () => {
    const guard = new RolesGuard(createReflectorMock(['ADMIN']));
    const ctx = createExecutionContext({});

    expect(guard.canActivate(ctx)).toBe(false);
  });

  it('returns false when user role is not allowed', () => {
    const guard = new RolesGuard(createReflectorMock(['ADMIN']));
    const ctx = createExecutionContext({ user: { id: 2, role: 'STUDENT' } });

    expect(guard.canActivate(ctx)).toBe(false);
  });
});
