import { prisma } from './prisma';

/**
 * Repository for Todo data access
 * Centralized boundary between data layer and application logic
 * Follows architecture requirement: keep database access behind repository boundary
 */
export const todoRepository = {
  /**
   * Find all todos
   */
  async findAll() {
    return prisma.todo.findMany({
      orderBy: { createdAt: 'asc' },
    });
  },

  /**
   * Find todo by ID
   */
  async findById(id: number) {
    return prisma.todo.findUnique({
      where: { id },
    });
  },

  /**
   * Create a new todo
   */
  async create(data: { title: string }) {
    return prisma.todo.create({
      data,
    });
  },

  /**
   * Update todo (reserved for future stories)
   */
  async update(id: number, data: Partial<{ title: string; completed: boolean }>) {
    return prisma.todo.update({
      where: { id },
      data,
    });
  },

  /**
   * Delete todo (reserved for future stories)
   */
  async delete(id: number) {
    return prisma.todo.delete({
      where: { id },
    });
  },
};
