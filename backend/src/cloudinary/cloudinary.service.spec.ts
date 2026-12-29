import { ServiceUnavailableException } from '@nestjs/common';

const { cloudMock } = vi.hoisted(() => ({
  cloudMock: {
    config: vi.fn(),
    uploader: {
      upload_stream: vi.fn(),
      destroy: vi.fn(),
    },
  },
}));

vi.mock('cloudinary', () => ({
  v2: cloudMock,
}));

import { CloudinaryService } from './cloudinary.service.js';

describe('CloudinaryService', () => {
  const configured = { cloud_name: 'demo', api_key: 'k', api_secret: 's' };

  it('isConfigured returns true only when all 3 credentials are present', () => {
    const service = new CloudinaryService();

    cloudMock.config.mockReturnValueOnce(configured);
    expect(service.isConfigured()).toBe(true);

    cloudMock.config.mockReturnValueOnce({ cloud_name: 'demo', api_key: '', api_secret: 's' });
    expect(service.isConfigured()).toBe(false);
  });

  it('uploadAvatar throws 503 when unconfigured', () => {
    cloudMock.config.mockReturnValue({});
    const service = new CloudinaryService();

    expect(() => service.uploadAvatar(Buffer.from('img'), 1)).toThrow(ServiceUnavailableException);
  });

  it('uploadAvatar resolves secure_url on stream success', async () => {
    cloudMock.config.mockReturnValue(configured);
    const end = vi.fn();
    cloudMock.uploader.upload_stream.mockImplementation((_opts: any, cb: any) => {
      return {
        end: (buf: Buffer) => {
          end(buf);
          cb(null, { secure_url: 'https://res.cloudinary.com/demo/user-5.jpg' });
        },
      };
    });

    const service = new CloudinaryService();
    const url = await service.uploadAvatar(Buffer.from('abc'), 5);

    expect(url).toBe('https://res.cloudinary.com/demo/user-5.jpg');
    expect(end).toHaveBeenCalledWith(Buffer.from('abc'));
    expect(cloudMock.uploader.upload_stream).toHaveBeenCalledWith(
      expect.objectContaining({
        folder: 'programmize/avatars',
        public_id: 'user-5',
        overwrite: true,
      }),
      expect.any(Function),
    );
  });

  it('uploadAvatar rejects on callback error or missing result', async () => {
    cloudMock.config.mockReturnValue(configured);
    const service = new CloudinaryService();

    cloudMock.uploader.upload_stream.mockImplementationOnce((_o: any, cb: any) => ({
      end: () => cb(new Error('upload failed'), undefined),
    }));
    await expect(service.uploadAvatar(Buffer.from('x'), 5)).rejects.toThrow('upload failed');

    cloudMock.uploader.upload_stream.mockImplementationOnce((_o: any, cb: any) => ({
      end: () => cb(null, undefined),
    }));
    await expect(service.uploadAvatar(Buffer.from('x'), 5)).rejects.toThrow(Error);
  });

  it('deleteAvatar throws 503 when unconfigured and calls destroy when configured', async () => {
    const service = new CloudinaryService();

    cloudMock.config.mockReturnValueOnce({});
    await expect(service.deleteAvatar(9)).rejects.toThrow(ServiceUnavailableException);

    cloudMock.config.mockReturnValueOnce(configured);
    cloudMock.uploader.destroy.mockResolvedValue({ result: 'ok' });
    await service.deleteAvatar(9);
    expect(cloudMock.uploader.destroy).toHaveBeenCalledWith('programmize/avatars/user-9', {
      invalidate: true,
    });
  });
});
