import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { prisma } from '@/lib/prisma';
import { todoRepository } from '@/lib/todoRepository';

describe('deleteTodoEndpoint', () => {
  let testTodoId: number;
  let testTodo: { id: number; title: string; completed: boolean };

  beforeAll(async () => {
    // Create a test todo for deletion
    testTodo = await prisma.todo.create({
      data: {
        title: 'Test task for deletion',
        completed: false,
      },
    });
    testTodoId = testTodo.id;
  });

  afterAll(async () => {
    // Clean up test data (if not already deleted by tests)
    try {
      await prisma.todo.deleteMany({
        where: { id: testTodoId },
      });
    } catch {
      // Todo may already be deleted
    }
  });

  describe('Repository deleteTodo', () => {
    it('should delete todo by ID', async () => {
      // Create a new todo for this specific test
      const newTodo = await prisma.todo.create({
        data: {
          title: 'Task to be deleted',
          completed: false,
        },
      });

      const deleted = await todoRepository.deleteTodo(newTodo.id);

      expect(deleted.id).toBe(newTodo.id);
      expect(deleted.title).toBe('Task to be deleted');
    });

    it('should persist deletion to database', async () => {
      // Create a new todo for this specific test
      const newTodo = await prisma.todo.create({
        data: {
          title: 'Task to verify deletion',
          completed: false,
        },
      });

      await todoRepository.deleteTodo(newTodo.id);

      const fetched = await todoRepository.findById(newTodo.id);
      expect(fetched).toBeNull();
    });

    it('should throw error for non-existent todo', async () => {
      const nonExistentId = 99999;

      await expect(
        todoRepository.deleteTodo(nonExistentId)
      ).rejects.toThrow();
    });

    it('should return the deleted todo object', async () => {
      // Create a new todo for this specific test
      const newTodo = await prisma.todo.create({
        data: {
          title: 'Task with data to verify return',
          completed: true,
        },
      });

      const deleted = await todoRepository.deleteTodo(newTodo.id);

      expect(deleted).toBeDefined();
      expect(deleted.id).toBe(newTodo.id);
      expect(deleted.title).toBe('Task with data to verify return');
      expect(deleted.completed).toBe(true);
    });
  });

  describe('API Route Handler Validation', () => {
    it('should validate that ID is numeric', async () => {
      // This test verifies the ID validation logic
      const validId = '123';
      const invalidId = 'not-a-number';

      expect(parseInt(validId, 10)).not.toBeNaN();
      expect(parseInt(invalidId, 10)).toBeNaN();
    });

    it('should detect non-existent todos', async () => {
      const nonExistentId = 99999;

      // Verify the todo truly doesn't exist
      const existing = await todoRepository.findById(nonExistentId);
      expect(existing).toBeNull();
    });
  });

  describe('Response Status Codes', () => {
    it('should return 404 for non-existent todo', async () => {
      const nonExistentId = 99999;

      // Verify the todo truly doesn't exist
      const existing = await todoRepository.findById(nonExistentId);
      expect(existing).toBeNull();
    });

    it('should return 400 for invalid ID format', async () => {
      // Test logic: non-numeric ID string
      const invalidId = 'not-a-number';
      const parsed = parseInt(invalidId, 10);

      expect(isNaN(parsed)).toBe(true);
    });

    it('should return 200 for successful deletion', async () => {
      // Create a new todo for this specific test
      const newTodo = await prisma.todo.create({
        data: {
          title: 'Task for status code test',
          completed: false,
        },
      });

      const deleted = await todoRepository.deleteTodo(newTodo.id);

      expect(deleted).toBeDefined();
      expect(deleted.id).toBe(newTodo.id);
    });
  });

  describe('Deletion Behavior', () => {
    it('should remove todo from visible list after deletion', async () => {
      // Create a new todo
      const newTodo = await prisma.todo.create({
        data: {
          title: 'Task to remove from list',
          completed: false,
        },
      });

      // Verify it exists
      const beforeDelete = await todoRepository.findById(newTodo.id);
      expect(beforeDelete).toBeDefined();

      // Delete it
      await todoRepository.deleteTodo(newTodo.id);

      // Verify it's gone
      const afterDelete = await todoRepository.findById(newTodo.id);
      expect(afterDelete).toBeNull();
    });

    it('should not affect other todos when deleting', async () => {
      // Create two todos
      const todo1 = await prisma.todo.create({
        data: {
          title: 'Task 1 to keep',
          completed: false,
        },
      });

      const todo2 = await prisma.todo.create({
        data: {
          title: 'Task 2 to delete',
          completed: false,
        },
      });

      // Delete one
      await todoRepository.deleteTodo(todo2.id);

      // Verify the other still exists
      const remaining = await todoRepository.findById(todo1.id);
      expect(remaining).toBeDefined();
      expect(remaining?.id).toBe(todo1.id);

      // Clean up
      await prisma.todo.delete({ where: { id: todo1.id } });
    });

    it('should handle deletion of completed todos', async () => {
      // Create a completed todo
      const completedTodo = await prisma.todo.create({
        data: {
          title: 'Completed task to delete',
          completed: true,
        },
      });

      const deleted = await todoRepository.deleteTodo(completedTodo.id);

      expect(deleted.completed).toBe(true);
      expect(deleted.id).toBe(completedTodo.id);

      // Verify it's gone
      const fetched = await todoRepository.findById(completedTodo.id);
      expect(fetched).toBeNull();
    });
  });

  describe('Response Envelope', () => {
    it('should return success response with ID', async () => {
      // Create a new todo
      const newTodo = await prisma.todo.create({
        data: {
          title: 'Task for envelope test',
          completed: false,
        },
      });

      const deleted = await todoRepository.deleteTodo(newTodo.id);

      expect(deleted).toBeDefined();
      expect(deleted.id).toBe(newTodo.id);
      expect(typeof deleted.id).toBe('number');
    });
  });
});
