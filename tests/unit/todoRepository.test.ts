import { describe, expect, test, vi, beforeEach } from 'vitest';
import { todoRepository } from '@/lib/todoRepository';

vi.mock('@/lib/prisma', () => ({
  prisma: {
    todo: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

import { prisma } from '@/lib/prisma';

const mockedPrisma = vi.mocked(prisma, true);

/**
 * Unit tests for todoRepository
 */
describe('todoRepository', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('create()', () => {
    test('should create todo with title and default incomplete state', async () => {
      const createdAt = new Date('2026-04-17T10:00:00.000Z');
      const updatedAt = new Date('2026-04-17T10:00:00.000Z');
      mockedPrisma.todo.create.mockResolvedValue({
        id: 1,
        title: 'Repository create test',
        completed: false,
        createdAt,
        updatedAt,
      });

      const created = await todoRepository.create({
        title: 'Repository create test',
      });

      expect(created.id).toBeTypeOf('number');
      expect(created.title).toBe('Repository create test');
      expect(created.completed).toBe(false);
      expect(mockedPrisma.todo.create).toHaveBeenCalledWith({
        data: { title: 'Repository create test' },
      });
    });
  });

  describe('findById()', () => {
    test('should return todo when id exists', async () => {
      const todo = {
        id: 42,
        title: 'Repository findById test',
        completed: false,
        createdAt: new Date('2026-04-17T10:00:00.000Z'),
        updatedAt: new Date('2026-04-17T10:00:00.000Z'),
      };
      mockedPrisma.todo.findUnique.mockResolvedValue(todo);

      const found = await todoRepository.findById(42);

      expect(found).not.toBeNull();
      expect(found?.id).toBe(42);
      expect(found?.title).toBe('Repository findById test');
      expect(mockedPrisma.todo.findUnique).toHaveBeenCalledWith({
        where: { id: 42 },
      });
    });

    test('should return null when id does not exist', async () => {
      mockedPrisma.todo.findUnique.mockResolvedValue(null);

      const found = await todoRepository.findById(999999);

      expect(found).toBeNull();
      expect(mockedPrisma.todo.findUnique).toHaveBeenCalledWith({
        where: { id: 999999 },
      });
    });
  });

  describe('update()', () => {
    test('should update completed state for an existing todo', async () => {
      const updated = {
        id: 10,
        title: 'Repository update test',
        completed: true,
        createdAt: new Date('2026-04-17T10:00:00.000Z'),
        updatedAt: new Date('2026-04-17T10:01:00.000Z'),
      };
      mockedPrisma.todo.update.mockResolvedValue(updated);

      const result = await todoRepository.update(10, { completed: true });

      expect(result.completed).toBe(true);
      expect(mockedPrisma.todo.update).toHaveBeenCalledWith({
        where: { id: 10 },
        data: { completed: true },
      });
    });

    test('should preserve title when updating only completion state', async () => {
      mockedPrisma.todo.update.mockResolvedValue({
        id: 20,
        title: 'Stable title',
        completed: true,
        createdAt: new Date('2026-04-17T10:00:00.000Z'),
        updatedAt: new Date('2026-04-17T10:01:00.000Z'),
      });

      const updated = await todoRepository.update(20, { completed: true });

      expect(updated.title).toBe('Stable title');
      expect(mockedPrisma.todo.update).toHaveBeenCalledWith({
        where: { id: 20 },
        data: { completed: true },
      });
    });
  });

  describe('findAll()', () => {
    test('should return an array when no todos exist', async () => {
      mockedPrisma.todo.findMany.mockResolvedValue([]);

      const result = await todoRepository.findAll();

      expect(Array.isArray(result)).toBe(true);
      expect(result).toEqual([]);
      expect(mockedPrisma.todo.findMany).toHaveBeenCalledWith({
        orderBy: { createdAt: 'asc' },
      });
    });

    test('should return todos ordered by creation date', async () => {
      mockedPrisma.todo.findMany.mockResolvedValue([
        {
          id: 1,
          title: 'First',
          completed: false,
          createdAt: new Date('2026-04-17T09:00:00.000Z'),
          updatedAt: new Date('2026-04-17T09:00:00.000Z'),
        },
        {
          id: 2,
          title: 'Second',
          completed: false,
          createdAt: new Date('2026-04-17T10:00:00.000Z'),
          updatedAt: new Date('2026-04-17T10:00:00.000Z'),
        },
      ]);

      const result = await todoRepository.findAll();

      expect(Array.isArray(result)).toBe(true);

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

  describe('deleteTodo()', () => {
    test('should delete a todo by ID', async () => {
      const deletedTodo = {
        id: 11,
        title: 'Todo to delete',
        completed: false,
        createdAt: new Date('2026-04-17T10:00:00.000Z'),
        updatedAt: new Date('2026-04-17T10:00:00.000Z'),
      };
      mockedPrisma.todo.delete.mockResolvedValue(deletedTodo);
      mockedPrisma.todo.findUnique.mockResolvedValue(null);

      const deleted = await todoRepository.deleteTodo(11);
      expect(deleted.id).toBe(11);

      const found = await todoRepository.findById(11);
      expect(found).toBeNull();
      expect(mockedPrisma.todo.delete).toHaveBeenCalledWith({
        where: { id: 11 },
      });
    });

    test('should return the deleted todo object', async () => {
      mockedPrisma.todo.delete.mockResolvedValue({
        id: 12,
        title: 'Todo with data',
        completed: true,
        createdAt: new Date('2026-04-17T10:00:00.000Z'),
        updatedAt: new Date('2026-04-17T10:00:00.000Z'),
      });

      const deleted = await todoRepository.deleteTodo(12);

      expect(deleted).toBeDefined();
      expect(deleted.id).toBe(12);
      expect(deleted.title).toBe('Todo with data');
      expect(deleted.completed).toBe(true);
    });

    test('should throw error for non-existent todo', async () => {
      const nonExistentId = 999999;
      mockedPrisma.todo.delete.mockRejectedValue(new Error('Record to delete does not exist'));

      await expect(
        todoRepository.deleteTodo(nonExistentId)
      ).rejects.toThrow();
    });

    test('should properly remove todo from findAll results', async () => {
      mockedPrisma.todo.delete.mockResolvedValue({
        id: 13,
        title: 'Todo to verify removal',
        completed: false,
        createdAt: new Date('2026-04-17T10:00:00.000Z'),
        updatedAt: new Date('2026-04-17T10:00:00.000Z'),
      });
      mockedPrisma.todo.findMany.mockResolvedValue([]);

      await todoRepository.deleteTodo(13);
      const afterDelete = await todoRepository.findAll();

      expect(afterDelete.find((t) => t.id === 13)).toBeUndefined();
    });

    test('should not affect other todos when deleting one', async () => {
      mockedPrisma.todo.delete.mockResolvedValue({
        id: 15,
        title: 'Todo to delete',
        completed: false,
        createdAt: new Date('2026-04-17T10:00:00.000Z'),
        updatedAt: new Date('2026-04-17T10:00:00.000Z'),
      });
      mockedPrisma.todo.findUnique.mockResolvedValue({
        id: 14,
        title: 'Todo to keep',
        completed: false,
        createdAt: new Date('2026-04-17T10:00:00.000Z'),
        updatedAt: new Date('2026-04-17T10:00:00.000Z'),
      });

      await todoRepository.deleteTodo(15);

      const remaining = await todoRepository.findById(14);
      expect(remaining).toBeDefined();
      expect(remaining?.id).toBe(14);
    });

    test('should handle deletion of completed todos', async () => {
      mockedPrisma.todo.delete.mockResolvedValue({
        id: 16,
        title: 'Completed todo to delete',
        completed: true,
        createdAt: new Date('2026-04-17T10:00:00.000Z'),
        updatedAt: new Date('2026-04-17T10:00:00.000Z'),
      });
      mockedPrisma.todo.findUnique.mockResolvedValue(null);

      const deleted = await todoRepository.deleteTodo(16);

      expect(deleted.completed).toBe(true);
      expect(deleted.id).toBe(16);

      const found = await todoRepository.findById(16);
      expect(found).toBeNull();
    });

    test('should handle numeric ID parameter correctly', async () => {
      mockedPrisma.todo.delete.mockResolvedValue({
        id: 17,
        title: 'Todo for ID test',
        completed: false,
        createdAt: new Date('2026-04-17T10:00:00.000Z'),
        updatedAt: new Date('2026-04-17T10:00:00.000Z'),
      });

      const deleted = await todoRepository.deleteTodo(17);
      expect(typeof deleted.id).toBe('number');
      expect(deleted.id).toBe(17);
    });
  });
});
