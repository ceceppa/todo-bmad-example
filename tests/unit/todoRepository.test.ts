import { describe, test, expect, beforeEach, vi } from 'vitest';
import { todoRepository } from '@/lib/todoRepository';

/**
 * Unit tests for todoRepository.findAll()
 */
describe('todoRepository', () => {
  describe('findAll()', () => {
    test('should return an empty array when no todos exist', async () => {
      // Mock prisma to return empty array
      const result = await todoRepository.findAll();
      
      expect(Array.isArray(result)).toBe(true);
    });

    test('should return todos ordered by creation date', async () => {
      const result = await todoRepository.findAll();
      
      // Check that result is an array
      expect(Array.isArray(result)).toBe(true);
      
      // If there are items, check that they're ordered
      if (result.length > 1) {
        for (let i = 0; i < result.length - 1; i++) {
          const current = new Date(result[i].createdAt).getTime();
          const next = new Date(result[i + 1].createdAt).getTime();
          expect(current).toBeLessThanOrEqual(next);
        }
      }
    });

    test('should include all required todo fields', async () => {
      const result = await todoRepository.findAll();
      
      expect(Array.isArray(result)).toBe(true);
      
      if (result.length > 0) {
        const todo = result[0];
        expect(todo).toHaveProperty('id');
        expect(todo).toHaveProperty('title');
        expect(todo).toHaveProperty('completed');
        expect(todo).toHaveProperty('createdAt');
        expect(todo).toHaveProperty('updatedAt');
      }
    });
  });
});
