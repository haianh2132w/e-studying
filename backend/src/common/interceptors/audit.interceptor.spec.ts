import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { firstValueFrom, of, throwError } from 'rxjs';
import { AuditInterceptor } from './audit.interceptor.js';
import { createExecutionContext, createReflectorMock } from '../../../test/helpers/mock-context.js';

describe('AuditInterceptor', () => {
  const createAudit = () => ({ log: vi.fn().mockResolvedValue(undefined) });

  it('skips audit for GET requests', async () => {
    const audit = createAudit();
    const interceptor = new AuditInterceptor(audit as any, createReflectorMock(false));
    const ctx = createExecutionContext({ method: 'GET', user: { id: 1, role: 'ADMIN' } });

    const result = await firstValueFrom(interceptor.intercept(ctx, { handle: () => of('ok') }));

    expect(result).toBe('ok');
    expect(audit.log).not.toHaveBeenCalled();
  });

  it('skips audit when skipAudit metadata is true', async () => {
    const audit = createAudit();
    const interceptor = new AuditInterceptor(audit as any, createReflectorMock(true));
    const ctx = createExecutionContext({ method: 'POST', user: { id: 1, role: 'ADMIN' } });

    await firstValueFrom(interceptor.intercept(ctx, { handle: () => of('ok') }));

    expect(audit.log).not.toHaveBeenCalled();
  });

  it('skips audit for anonymous users and STUDENT role', async () => {
    const audit = createAudit();
    const interceptor = new AuditInterceptor(audit as any, createReflectorMock(false));

    await firstValueFrom(
      interceptor.intercept(createExecutionContext({ method: 'POST' }), {
        handle: () => of('ok'),
      }),
    );
    await firstValueFrom(
      interceptor.intercept(
        createExecutionContext({ method: 'PATCH', user: { id: 5, role: 'STUDENT' } }),
        { handle: () => of('ok') },
      ),
    );

    expect(audit.log).not.toHaveBeenCalled();
  });

  it.each(['POST', 'PUT', 'PATCH', 'DELETE'])(
    'logs SUCCESS on %s for INSTRUCTOR/ADMIN without recording req.body',
    async (method) => {
      const audit = createAudit();
      const interceptor = new AuditInterceptor(audit as any, createReflectorMock(false));
      const ctx = createExecutionContext({
        method,
        user: { id: 10, role: 'INSTRUCTOR' },
        route: { path: '/api/instructor/chapters/:id' },
        path: '/api/instructor/chapters/42',
        params: { id: '42' },
        ip: '127.0.0.1',
        body: { secretPassword: 'do-not-log-this' },
      });

      const result = await firstValueFrom(
        interceptor.intercept(ctx, { handle: () => of({ saved: true }) }),
      );

      expect(result).toEqual({ saved: true });
      expect(audit.log).toHaveBeenCalledWith({
        userId: 10,
        action: method,
        entity: '/api/instructor/chapters/:id',
        entityId: '42',
        ip: '127.0.0.1',
        metadata: { outcome: 'SUCCESS', params: { id: '42' } },
      });
    },
  );

  it('falls back to req.path and entityId null when route/params are absent', async () => {
    const audit = createAudit();
    const interceptor = new AuditInterceptor(audit as any, createReflectorMock(false));
    const ctx = createExecutionContext({
      method: 'POST',
      user: { id: 1, role: 'ADMIN' },
      path: '/api/admin/settings',
      ip: '::1',
    });

    await firstValueFrom(interceptor.intercept(ctx, { handle: () => of('ok') }));

    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({
        entity: '/api/admin/settings',
        entityId: null,
        metadata: { outcome: 'SUCCESS', params: undefined },
      }),
    );
  });

  it('logs DENIED and rethrows on 403 ForbiddenException', async () => {
    const audit = createAudit();
    const interceptor = new AuditInterceptor(audit as any, createReflectorMock(false));
    const ctx = createExecutionContext({
      method: 'DELETE',
      user: { id: 10, role: 'INSTRUCTOR' },
      route: { path: '/api/instructor/courses/:id' },
      params: { id: '7' },
      ip: '10.0.0.1',
    });

    await expect(
      firstValueFrom(
        interceptor.intercept(ctx, {
          handle: () => throwError(() => new ForbiddenException('nope')),
        }),
      ),
    ).rejects.toThrow(ForbiddenException);

    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 10,
        action: 'DELETE',
        entityId: '7',
        metadata: { outcome: 'DENIED', params: { id: '7' } },
      }),
    );
  });

  it('does not log on non-403 errors', async () => {
    const audit = createAudit();
    const interceptor = new AuditInterceptor(audit as any, createReflectorMock(false));
    const ctx = createExecutionContext({
      method: 'POST',
      user: { id: 10, role: 'ADMIN' },
      path: '/api/admin/users',
    });

    await expect(
      firstValueFrom(
        interceptor.intercept(ctx, {
          handle: () => throwError(() => new BadRequestException('bad')),
        }),
      ),
    ).rejects.toThrow(BadRequestException);

    expect(audit.log).not.toHaveBeenCalled();
  });
});
