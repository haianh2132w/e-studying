import { BadRequestException } from '@nestjs/common';
import {
  cleanFileName,
  DOC_TYPES,
  IMAGE_TYPES,
  LESSON_FILE_TYPES,
  validateUpload,
  VIDEO_TYPES,
} from './file-validator.js';

const PDF_BUF = Buffer.from('%PDF-1.7 test');
const ZIP_BUF = Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00]);
const MP4_BUF = Buffer.from([0x00, 0x00, 0x00, 0x20, 0x66, 0x74, 0x79, 0x70, 0x69]);
const WEBM_BUF = Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0x9f]);
const JPG_BUF = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);
const PNG_BUF = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
const WEBP_BUF = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBP'), Buffer.from([0])]);

describe('file-validator', () => {
  it('validates all allowed document, video, and image types', () => {
    expect(validateUpload({ originalname: 'a.pdf', mimetype: 'application/pdf', buffer: PDF_BUF, size: PDF_BUF.length }, DOC_TYPES)).toBe('pdf');
    expect(validateUpload({ originalname: 'a.docx', mimetype: DOC_TYPES.docx.contentType, buffer: ZIP_BUF, size: ZIP_BUF.length }, DOC_TYPES)).toBe('docx');
    expect(validateUpload({ originalname: 'a.pptx', mimetype: DOC_TYPES.pptx.contentType, buffer: ZIP_BUF, size: ZIP_BUF.length }, DOC_TYPES)).toBe('pptx');
    expect(validateUpload({ originalname: 'v.mp4', mimetype: 'video/mp4', buffer: MP4_BUF, size: MP4_BUF.length }, VIDEO_TYPES)).toBe('mp4');
    expect(validateUpload({ originalname: 'v.webm', mimetype: 'video/webm', buffer: WEBM_BUF, size: WEBM_BUF.length }, VIDEO_TYPES)).toBe('webm');
    expect(validateUpload({ originalname: 'i.jpeg', mimetype: 'image/jpeg', buffer: JPG_BUF, size: JPG_BUF.length }, IMAGE_TYPES)).toBe('jpg');
    expect(validateUpload({ originalname: 'i.png', mimetype: 'image/png', buffer: PNG_BUF, size: PNG_BUF.length }, IMAGE_TYPES)).toBe('png');
    expect(validateUpload({ originalname: 'i.webp', mimetype: 'image/webp', buffer: WEBP_BUF, size: WEBP_BUF.length }, IMAGE_TYPES)).toBe('webp');
    expect(Object.keys(LESSON_FILE_TYPES)).toEqual(['pdf', 'docx', 'pptx', 'mp4', 'webm']);
  });

  it('rejects missing files, prototype-key extensions, empty files, unsupported extensions, mismatched mime, and invalid magic bytes', () => {
    expect(() => validateUpload(undefined, IMAGE_TYPES)).toThrow(BadRequestException);

    expect(() =>
      validateUpload({ originalname: 'avatar.constructor', mimetype: 'image/jpeg', buffer: JPG_BUF, size: JPG_BUF.length }, IMAGE_TYPES),
    ).toThrow(BadRequestException);

    expect(() =>
      validateUpload({ originalname: 'a.pdf', mimetype: 'application/pdf', buffer: Buffer.alloc(0), size: 0 }, DOC_TYPES),
    ).toThrow(BadRequestException);

    expect(() =>
      validateUpload({ originalname: 'a.exe', mimetype: 'application/octet-stream', buffer: PDF_BUF, size: 10 }, DOC_TYPES),
    ).toThrow(BadRequestException);

    expect(() =>
      validateUpload({ originalname: 'a.pdf', mimetype: 'image/png', buffer: PDF_BUF, size: 10 }, DOC_TYPES),
    ).toThrow(BadRequestException);

    expect(() =>
      validateUpload({ originalname: 'a.pdf', mimetype: 'application/pdf', buffer: Buffer.from('nope'), size: 4 }, DOC_TYPES),
    ).toThrow(BadRequestException);
  });

  it('cleanFileName sanitizes unsafe characters, preserves UTF-8 Vietnamese, truncates, and falls back', () => {
    const latin1Vietnamese = Buffer.from('Bài giảng 1: <NestJS>?.pdf', 'utf8').toString('latin1');
    expect(cleanFileName(latin1Vietnamese, 'pdf')).toBe('Bài giảng 1 NestJS.pdf');

    expect(cleanFileName('///<>.pdf', 'pdf')).toBe('tai-lieu.pdf');

    const longName = `${'a'.repeat(200)}.pdf`;
    expect(cleanFileName(longName, 'pdf')).toBe(`${'a'.repeat(150)}.pdf`);
  });
});
