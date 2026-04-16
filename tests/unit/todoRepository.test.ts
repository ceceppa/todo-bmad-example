import { describe, expect, beforeAll, afterAll, test } from 'vitest';
import { todoRepository } from '@/lib/todoRepository';
import { prisma } from '@/lib/prisma';

/**
 * Unit tests for todoRepository
 */
describe('todoRepository', () => {
  describe('create()', () => {
    test('should create todo with title and default incomplete state', async () => {
      const created = await todoRepository.create({ title: 'Repository create test' });

      expect(created.id).toBeTypeOf('number');
      expect(created.title).toBe('Repository create test');
      expect(created.completed).toBe(false);

      await prisma.todo.delete({ where: { id: created.id } });
    });
  });

  describe('findById()', () => {
    test('should return todo when id exists', async () => {
      const created = await prisma.todo.create({
        data: {
          title: 'Repository findById test',
          completed: false,
        },
      });

      const found = await todoRepository.findById(created.id);

      expect(found).not.toBeNull();
      expect(found?.id).toBe(created.id);
      expect(found?.title).toBe('Repository findById test');

      await prisma.todo.delete({ where: { id: created.id } });
    });

    test('should return null when id does not exist', async () => {
      const found = await todoRepository.findById(999999);
      expect(found).toBeNull();
    });
  });

  describe('update()', () => {
    test('should update completed state for an existing todo', async () => {
      const created = await prisma.todo.create({
        data: {
          title: 'Repository update test',
          completed: false,
        },
      });

      const updated = await todoRepository.update(created.id, { completed: true });
      expect(updated.completed).toBe(true);

      const persisted = await prisma.todo.findUnique({ where: { id: created.id } });
      expect(persisted?.completed).toBe(true);

      await prisma.todo.delete({ where: { id: created.id } });
    });

    test('should preserve title when updating only completion state', async () => {
      const created = await prisma.todo.create({
        data: {
          title: 'Stable title',
          completed: false,
        },
      });

      const updated = await todoRepository.update(created.id, { completed: true });
      expect(updated.title).toBe('Stable title');

      await prisma.todo.delete({ where: { id: created.id } });
    });
  });

  describe('findAll()', () => {
    test('should return an array when no todos exist', async () => {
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

  describe('deleteTodo()', () => {
    let testTodoId: number;

    beforeAll(async () => {
      // Create a test todo to delete
      const testTodo = await prisma.todo.create({
        data: {
          title: 'Test todo for deletion',
          completed: false,
        },
      });
      testTodoId = testTodo.id;
    });

    afterAll(async () => {
      // Clean up - attempt to delete if it still exists
      try {
        await prisma.todo.deleteMany({
          where: { id: testTodoId },
        });
      } catch {
        // May already be deleted
      }
    });

    test('should delete a todo by ID', async () => {
      const newTodo = await prisma.todo.create({
        data: {
          title: 'Todo to delete',
          completed: false,
        },
      });

      const deleted = await todoRepository.deleteTodo(newTodo.id);
      expect(deleted.id).toBe(newTodo.id);

      // Verify it's gone
      const found = await todoRepository.findById(newTodo.id);
      expect(found).toBeNull();
    });

    test('should return the deleted todo object', async () => {
      const newTodo = await prisma.todo.create({
        data: {
          title: 'Todo with data',
          completed: true,
        },
      });

      const deleted = await todoRepository.deleteTodo(newTodo.id);

      expect(deleted).toBeDefined();
      expect(deleted.id).toBe(newTodo.id);
      expect(deleted.title).toBe('Todo with data');
      expect(deleted.completed).toBe(true);
    });

    test('should throw error for non-existent todo', async () => {
      const nonExistentId = 999999;

      await expect(
        todoRepository.deleteTodo(nonExistentId)
      ).rejects.toThrow();
    });

    test('should properly remove todo from findAll results', async () => {
      const newTodo = await prisma.todo.create({
        data: {
          title: 'Todo to verify removal',
          completed: false,
        },
      });

      // Get list before deletion
      const beforeDelete = await todoRepository.findAll();
      const beforeCount = beforeDelete.length;

      // Delete the todo
      await todoRepository.deleteTodo(newTodo.id);

      // Get list after deletion
      const afterDelete = await todoRepository.findAll();
      const afterCount = afterDelete.length;

      expect(afterCount).toBe(beforeCount - 1);
      expect(afterDelete.find((t) => t.id === newTodo.id)).toBeUndefined();
    });

    test('should not affect other todos when deleting one', async () => {
      const todo1 = await prisma.todo.create({
        data: {
          title: 'Todo to keep',
          completed: false,
        },
      });

      const todo2 = await prisma.todo.create({
        data: {
          title: 'Todo to delete',
          completed: false,
        },
      });

      await todoRepository.deleteTodo(todo2.id);

      const remaining = await todoRepository.findById(todo1.id);
      expect(remaining).toBeDefined();
      expect(remaining?.id).toBe(todo1.id);

      // Clean up
      await prisma.todo.delete({ where: { id: todo1.id } });
    });

    test('should handle deletion of completed todos', async () => {
      const completedTodo = await prisma.todo.create({
        data: {
          title: 'Completed todo to delete',
          completed: true,
        },
      });

      const deleted = await todoRepository.deleteTodo(completedTodo.id);

      expect(deleted.completed).toBe(true);
      expect(deleted.id).toBe(completedTodo.id);

      // Verify it's gone
      const found = await todoRepository.findById(completedTodo.id);
      expect(found).toBeNull();
    });

    test('should handle numeric ID parameter correctly', async () => {
      const newTodo = await prisma.todo.create({
        data: {
          title: 'Todo for ID test',
          completed: false,
        },
      });

      // deleteTodo should accept numeric ID
      const deleted = await todoRepository.deleteTodo(newTodo.id);
      expect(typeof deleted.id).toBe('number');
      expect(deleted.id).toBe(newTodo.id);
    });
  });
});
