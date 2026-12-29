import { BadRequestException } from '@nestjs/common';
import { validateImage } from './image-validator.js';

const JPG_BUF = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
const PNG_BUF = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
const WEBP_BUF = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBP'), Buffer.from([0x00])]);

describe('validateImage', () => {
  it('accepts valid jpg, jpeg (normalized to jpg), png, and webp files', () => {
    expect(
      validateImage({ originalname: 'photo.jpg', mimetype: 'image/jpeg', buffer: JPG_BUF, size: JPG_BUF.length }),
    ).toBe('jpg');
    expect(
      validateImage({ originalname: 'PHOTO.JPEG', mimetype: 'image/jpeg', buffer: JPG_BUF, size: JPG_BUF.length }),
    ).toBe('jpg');
    expect(
      validateImage({ originalname: 'avatar.png', mimetype: 'image/png', buffer: PNG_BUF, size: PNG_BUF.length }),
    ).toBe('png');
    expect(
      validateImage({ originalname: 'banner.webp', mimetype: 'image/webp', buffer: WEBP_BUF, size: WEBP_BUF.length }),
    ).toBe('webp');
  });

  it('rejects missing or empty file', () => {
    expect(() => validateImage(undefined)).toThrow(BadRequestException);
    expect(() =>
      validateImage({ originalname: 'a.jpg', mimetype: 'image/jpeg', buffer: Buffer.alloc(0), size: 0 }),
    ).toThrow(BadRequestException);
  });

  it('rejects unsupported extensions including prototype key constructor', () => {
    expect(() =>
      validateImage({ originalname: 'noext', mimetype: 'image/jpeg', buffer: JPG_BUF, size: JPG_BUF.length }),
    ).toThrow(BadRequestException);
    expect(() =>
      validateImage({ originalname: 'evil.svg', mimetype: 'image/svg+xml', buffer: JPG_BUF, size: JPG_BUF.length }),
    ).toThrow(BadRequestException);
    expect(() =>
      validateImage({ originalname: 'file.constructor', mimetype: 'image/jpeg', buffer: JPG_BUF, size: JPG_BUF.length }),
    ).toThrow(BadRequestException);
  });

  it('rejects mismatched mime type', () => {
    expect(() =>
      validateImage({ originalname: 'avatar.png', mimetype: 'image/jpeg', buffer: PNG_BUF, size: PNG_BUF.length }),
    ).toThrow(BadRequestException);
  });

  it('rejects invalid magic bytes or buffers that are too short', () => {
    expect(() =>
      validateImage({ originalname: 'a.jpg', mimetype: 'image/jpeg', buffer: Buffer.from([0xff, 0xd8, 0xff]), size: 3 }),
    ).toThrow(BadRequestException);
    expect(() =>
      validateImage({ originalname: 'a.png', mimetype: 'image/png', buffer: Buffer.from('not-a-png'), size: 9 }),
    ).toThrow(BadRequestException);
    expect(() =>
      validateImage({ originalname: 'a.webp', mimetype: 'image/webp', buffer: Buffer.from('RIFF1234AVI '), size: 12 }),
    ).toThrow(BadRequestException);
  });
});
