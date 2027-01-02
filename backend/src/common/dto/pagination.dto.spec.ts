import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { paginateResult, PaginationDto } from './pagination.dto.js';

describe('pagination.dto', () => {
  describe('paginateResult', () => {
    it('returns items, metadata, and ceil totalPages for normal and edge counts', () => {
      expect(paginateResult(['a', 'b'], 25, 2, 10)).toEqual({
        items: ['a', 'b'],
        total: 25,
        page: 2,
        limit: 10,
        totalPages: 3,
      });

      expect(paginateResult(['a'], 20, 2, 10).totalPages).toBe(2);
      expect(paginateResult([], 0, 1, 12).totalPages).toBe(0);
    });
  });

  describe('PaginationDto', () => {
    it('defaults to page 1 and limit 12 and coerces strings', async () => {
      const def = new PaginationDto();
      expect(def.page).toBe(1);
      expect(def.limit).toBe(12);
      expect(await validate(def)).toHaveLength(0);

      const coerced = plainToInstance(PaginationDto, { page: '3', limit: '50' });
      expect(coerced.page).toBe(3);
      expect(coerced.limit).toBe(50);
      expect(await validate(coerced)).toHaveLength(0);
    });

    it('rejects page < 1 and limit > 50 or < 1', async () => {
      expect(await validate(plainToInstance(PaginationDto, { page: 0 }))).toHaveLength(1);
      expect(await validate(plainToInstance(PaginationDto, { limit: 51 }))).toHaveLength(1);
      expect(await validate(plainToInstance(PaginationDto, { limit: 0 }))).toHaveLength(1);
    });
  });
});
