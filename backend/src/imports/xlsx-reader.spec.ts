import { BadRequestException } from '@nestjs/common';
import ExcelJS from 'exceljs';
import { readSheet, validateXlsx, XLSX_MIME, type Col } from './xlsx-reader.js';
import { buildXlsxBuffer } from '../../test/helpers/mock-context.js';

describe('xlsx-reader', () => {
  const cols: Col[] = [
    { key: 'name', kind: 'string', required: true, note: 'name' },
    { key: 'score', kind: 'number', note: 'score' },
    { key: 'active', kind: 'boolean', note: 'active' },
    { key: 'joined', kind: 'date', note: 'joined' },
  ];

  describe('validateXlsx', () => {
    it('accepts a valid generated .xlsx buffer', async () => {
      const buf = await buildXlsxBuffer([['name'], ['Alice']]);
      expect(() =>
        validateXlsx({ originalname: 'test.xlsx', mimetype: XLSX_MIME, buffer: buf, size: buf.length }),
      ).not.toThrow();
    });

    it('rejects missing, empty, wrong ext, wrong mime, non-ZIP, and malformed ZIP buffers', () => {
      expect(() => validateXlsx(undefined)).toThrow(BadRequestException);
      expect(() =>
        validateXlsx({ originalname: 'a.xlsx', mimetype: XLSX_MIME, buffer: Buffer.alloc(0), size: 0 }),
      ).toThrow(BadRequestException);
      expect(() =>
        validateXlsx({ originalname: 'a.csv', mimetype: XLSX_MIME, buffer: Buffer.from('PK\x03\x04'), size: 4 }),
      ).toThrow(BadRequestException);
      expect(() =>
        validateXlsx({ originalname: 'a.xlsx', mimetype: 'text/plain', buffer: Buffer.from('PK\x03\x04'), size: 4 }),
      ).toThrow(BadRequestException);
      expect(() =>
        validateXlsx({ originalname: 'a.xlsx', mimetype: XLSX_MIME, buffer: Buffer.from('not-zip'), size: 7 }),
      ).toThrow(BadRequestException);
      expect(() =>
        validateXlsx({
          originalname: 'a.xlsx',
          mimetype: XLSX_MIME,
          buffer: Buffer.from([0x50, 0x4b, 0x03, 0x04, 0, 0, 0, 0]),
          size: 8,
        }),
      ).toThrow(BadRequestException);
    });

    it('rejects zip bomb exceeding 30 MB uncompressed size in central directory', () => {
      // Build minimal ZIP with 1 central directory entry declaring uncompressedSize = 40 MB
      const cd = Buffer.alloc(46);
      cd.writeUInt32LE(0x02014b50, 0);
      cd.writeUInt32LE(40 * 1024 * 1024, 24);
      const eocd = Buffer.alloc(22);
      eocd.writeUInt32LE(0x06054b50, 0);
      eocd.writeUInt16LE(1, 10);
      eocd.writeUInt32LE(cd.length, 12);
      eocd.writeUInt32LE(4, 16);
      const buf = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), cd, eocd]);

      expect(() =>
        validateXlsx({ originalname: 'bomb.xlsx', mimetype: XLSX_MIME, buffer: buf, size: buf.length }),
      ).toThrow(BadRequestException);
    });
  });

  describe('readSheet', () => {
    it('coerces string/number/boolean/date values, flattens richText/hyperlink, and skips empty rows', async () => {
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet('Data');
      ws.addRow(['NAME', 'score', 'active', 'joined']);
      ws.addRow([
        { richText: [{ text: 'Alice ' }, { text: 'Smith' }] },
        '42',
        'có',
        new Date('2026-03-04T00:00:00Z'),
      ]);
      ws.addRow([{ text: 'Bob', hyperlink: 'https://example.com' }, 7, 'no', '2026-05-06']);
      ws.addRow([null, null, null, null]);
      const buf = Buffer.from(await wb.xlsx.writeBuffer());

      const rows = await readSheet(buf, cols, 10);

      expect(rows).toHaveLength(2);
      expect(rows[0]).toEqual({
        row: 2,
        values: { name: 'Alice Smith', score: 42, active: true, joined: '2026-03-04' },
        errors: [],
      });
      expect(rows[1]).toEqual({
        row: 3,
        values: { name: 'Bob', score: 7, active: false, joined: '2026-05-06' },
        errors: [],
      });
    });

    it('records per-row errors for formula cells and invalid types', async () => {
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet('Data');
      ws.addRow(['name', 'score', 'active', 'joined']);
      ws.addRow([{ formula: '1+1', result: 2 }, 'not-num', 'maybe', 12345]);
      const buf = Buffer.from(await wb.xlsx.writeBuffer());

      const rows = await readSheet(buf, cols, 10);
      expect(rows[0].errors.length).toBeGreaterThanOrEqual(4);
    });

    it('rejects unknown header, duplicate header, missing required header, empty sheet, and > maxRows', async () => {
      await expect(readSheet(await buildXlsxBuffer([['name', 'bogus'], ['a', 'b']]), cols, 10)).rejects.toThrow(
        BadRequestException,
      );
      await expect(readSheet(await buildXlsxBuffer([['name', 'name'], ['a', 'b']]), cols, 10)).rejects.toThrow(
        BadRequestException,
      );
      await expect(readSheet(await buildXlsxBuffer([['score'], [1]]), cols, 10)).rejects.toThrow(
        BadRequestException,
      );
      await expect(readSheet(await buildXlsxBuffer([['name']]), cols, 10)).rejects.toThrow(
        BadRequestException,
      );
      await expect(
        readSheet(await buildXlsxBuffer([['name'], ['a'], ['b'], ['c']]), cols, 2),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
