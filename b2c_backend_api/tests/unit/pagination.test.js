import { jest } from '@jest/globals';
import { buildPaginationMeta, buildCursorMeta } from '../../src/utils/pagination.js';

describe('Pagination Utilities', () => {
  describe('buildPaginationMeta', () => {
    it('should return correct meta for multiple pages', () => {
      const meta = buildPaginationMeta(100, 2, 10);
      expect(meta).toEqual({
        page: 2,
        limit: 10,
        total: 100,
        totalPages: 10,
        hasNextPage: true,
        hasPrevPage: true,
      });
    });

    it('should handle first page', () => {
      const meta = buildPaginationMeta(50, 1, 10);
      expect(meta.hasPrevPage).toBe(false);
      expect(meta.hasNextPage).toBe(true);
      expect(meta.totalPages).toBe(5);
    });

    it('should handle last page', () => {
      const meta = buildPaginationMeta(50, 5, 10);
      expect(meta.hasNextPage).toBe(false);
      expect(meta.hasPrevPage).toBe(true);
    });

    it('should handle single page', () => {
      const meta = buildPaginationMeta(5, 1, 10);
      expect(meta.totalPages).toBe(1);
      expect(meta.hasNextPage).toBe(false);
      expect(meta.hasPrevPage).toBe(false);
    });

    it('should handle zero total', () => {
      const meta = buildPaginationMeta(0, 1, 10);
      expect(meta.totalPages).toBe(0);
      expect(meta.hasNextPage).toBe(false);
      expect(meta.hasPrevPage).toBe(false);
      expect(meta.total).toBe(0);
    });

    it('should calculate totalPages correctly with remainder', () => {
      const meta = buildPaginationMeta(25, 1, 10);
      expect(meta.totalPages).toBe(3);
    });
  });

  describe('buildCursorMeta', () => {
    it('should set hasMore=true when items exceed limit', () => {
      const items = [{ _id: '1' }, { _id: '2' }, { _id: '3' }];
      const result = buildCursorMeta(items, 2);
      expect(result.meta.hasMore).toBe(true);
      expect(result.items).toHaveLength(2);
    });

    it('should set hasMore=false when items equal limit', () => {
      const items = [{ _id: '1' }, { _id: '2' }];
      const result = buildCursorMeta(items, 2);
      expect(result.meta.hasMore).toBe(false);
      expect(result.items).toHaveLength(2);
    });

    it('should set hasMore=false when items less than limit', () => {
      const items = [{ _id: '1' }];
      const result = buildCursorMeta(items, 5);
      expect(result.meta.hasMore).toBe(false);
    });

    it('should set nextCursor correctly when hasMore', () => {
      const items = [{ _id: 'a' }, { _id: 'b' }, { _id: 'c' }];
      const result = buildCursorMeta(items, 2);
      expect(result.meta.nextCursor).toBe('b');
    });

    it('should set nextCursor to null when no more items', () => {
      const items = [{ _id: 'a' }, { _id: 'b' }];
      const result = buildCursorMeta(items, 5);
      expect(result.meta.nextCursor).toBeNull();
    });

    it('should pop extra item when hasMore', () => {
      const items = [{ _id: '1' }, { _id: '2' }, { _id: '3' }];
      const result = buildCursorMeta(items, 2);
      expect(result.items).toHaveLength(2);
      expect(result.items[1]._id).toBe('2');
    });

    it('should handle empty array', () => {
      const items = [];
      const result = buildCursorMeta(items, 10);
      expect(result.meta.hasMore).toBe(false);
      expect(result.meta.nextCursor).toBeNull();
      expect(result.items).toHaveLength(0);
    });
  });
});
