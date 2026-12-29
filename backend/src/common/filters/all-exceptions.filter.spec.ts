import { BadRequestException, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AllExceptionsFilter } from './all-exceptions.filter.js';
import { createArgumentsHost } from '../../../test/helpers/mock-context.js';

describe('AllExceptionsFilter', () => {
  function setup(url = '/api/test', method = 'GET') {
    const json = vi.fn();
    const status = vi.fn(() => ({ json }));
    const req = { url, method };
    const res = { status };
    const host = createArgumentsHost(req, res);
    const filter = new AllExceptionsFilter();
    return { filter, host, status, json };
  }

  it('handles HttpException without logging 4xx error', () => {
    const errSpy = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    const { filter, host, status, json } = setup('/api/courses');

    filter.catch(new BadRequestException('Invalid id'), host);

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 400,
        message: expect.objectContaining({ message: 'Invalid id' }),
        path: '/api/courses',
        timestamp: expect.any(String),
      }),
    );
    expect(errSpy).not.toHaveBeenCalled();
  });

  it('maps Prisma P2002 to 409', () => {
    const errSpy = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    const { filter, host, status, json } = setup('/api/users', 'POST');
    const err = new Prisma.PrismaClientKnownRequestError('Unique constraint', {
      code: 'P2002',
      clientVersion: '6.19.3',
    });

    filter.catch(err, host);

    expect(status).toHaveBeenCalledWith(409);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 409, message: 'Dữ liệu đã tồn tại' }),
    );
    expect(errSpy).not.toHaveBeenCalled();
  });

  it('maps Prisma P2025 to 404', () => {
    const { filter, host, status, json } = setup('/api/users/99', 'GET');
    const err = new Prisma.PrismaClientKnownRequestError('Not found', {
      code: 'P2025',
      clientVersion: '6.19.3',
    });

    filter.catch(err, host);

    expect(status).toHaveBeenCalledWith(404);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 404, message: 'Không tìm thấy dữ liệu' }),
    );
  });

  it('maps other Prisma codes to 500 and logs error', () => {
    const errSpy = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    const { filter, host, status, json } = setup('/api/items', 'POST');
    const err = new Prisma.PrismaClientKnownRequestError('Foreign key', {
      code: 'P2003',
      clientVersion: '6.19.3',
    });

    filter.catch(err, host);

    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 500, message: 'Internal server error' }),
    );
    expect(errSpy).toHaveBeenCalledWith('POST /api/items', err.stack);
  });

  it('handles unknown Error and non-Error values as 500 and logs them', () => {
    const errSpy = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    const { filter, host, status } = setup('/api/boom', 'DELETE');

    filter.catch(new Error('kaboom'), host);
    expect(status).toHaveBeenCalledWith(500);
    expect(errSpy).toHaveBeenCalledWith('DELETE /api/boom', expect.stringContaining('kaboom'));

    filter.catch('raw failure', host);
    expect(errSpy).toHaveBeenCalledWith('DELETE /api/boom', 'raw failure');
  });
});
