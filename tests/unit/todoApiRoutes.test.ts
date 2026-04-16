import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GET, POST } from '@/app/api/todos/route';
import { DELETE, PUT } from '@/app/api/todos/[id]/route';

const { mockTodoRepository } = vi.hoisted(() => ({
    mockTodoRepository: {
        findAll: vi.fn(),
        create: vi.fn(),
        findById: vi.fn(),
        update: vi.fn(),
        deleteTodo: vi.fn(),
    },
}));

vi.mock('@/lib/todoRepository', () => ({
    todoRepository: mockTodoRepository,
}));

describe('todo API route handlers', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('GET /api/todos', () => {
        it('returns 200 with success envelope when repository returns todos', async () => {
            mockTodoRepository.findAll.mockResolvedValueOnce([
                {
                    id: 1,
                    title: 'First task',
                    completed: false,
                    createdAt: new Date('2026-04-16T08:00:00.000Z'),
                    updatedAt: new Date('2026-04-16T08:00:00.000Z'),
                },
            ]);

            const response = await GET();
            const payload = await response.json();

            expect(response.status).toBe(200);
            expect(payload.data).toHaveLength(1);
            expect(payload.data[0].title).toBe('First task');
        });

        it('returns 500 with error envelope when repository throws', async () => {
            mockTodoRepository.findAll.mockRejectedValueOnce(new Error('DB down'));

            const response = await GET();
            const payload = await response.json();

            expect(response.status).toBe(500);
            expect(payload.error.code).toBe('FETCH_ERROR');
            expect(payload.error.details.cause).toContain('DB down');
        });
    });

    describe('POST /api/todos', () => {
        it('returns 201 and created todo for valid payload', async () => {
            mockTodoRepository.create.mockResolvedValueOnce({
                id: 10,
                title: 'Ship tests',
                completed: false,
                createdAt: new Date('2026-04-16T09:00:00.000Z'),
                updatedAt: new Date('2026-04-16T09:00:00.000Z'),
            });

            const request = new Request('http://localhost/api/todos', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ title: '  Ship tests  ' }),
            });

            const response = await POST(request as never);
            const payload = await response.json();

            expect(response.status).toBe(201);
            expect(mockTodoRepository.create).toHaveBeenCalledWith({ title: 'Ship tests' });
            expect(payload.data.id).toBe(10);
        });

        it('returns 400 for validation failure', async () => {
            const request = new Request('http://localhost/api/todos', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ title: '   ' }),
            });

            const response = await POST(request as never);
            const payload = await response.json();

            expect(response.status).toBe(400);
            expect(payload.error.code).toBe('VALIDATION_ERROR');
            expect(payload.error.details.field).toBe('title');
            expect(mockTodoRepository.create).not.toHaveBeenCalled();
        });
    });

    describe('PUT /api/todos/[id]', () => {
        it('returns 200 and updated todo for valid request', async () => {
            mockTodoRepository.findById.mockResolvedValueOnce({
                id: 2,
                title: 'Done item',
                completed: false,
                createdAt: new Date('2026-04-16T09:30:00.000Z'),
                updatedAt: new Date('2026-04-16T09:30:00.000Z'),
            });
            mockTodoRepository.update.mockResolvedValueOnce({
                id: 2,
                title: 'Done item',
                completed: true,
                createdAt: new Date('2026-04-16T09:30:00.000Z'),
                updatedAt: new Date('2026-04-16T09:40:00.000Z'),
            });

            const request = new Request('http://localhost/api/todos/2', {
                method: 'PUT',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ completed: true }),
            });

            const response = await PUT(request as never, {
                params: Promise.resolve({ id: '2' }),
            });
            const payload = await response.json();

            expect(response.status).toBe(200);
            expect(payload.data.completed).toBe(true);
            expect(mockTodoRepository.update).toHaveBeenCalledWith(2, { completed: true });
        });

        it('returns 400 for invalid id', async () => {
            const request = new Request('http://localhost/api/todos/not-a-number', {
                method: 'PUT',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ completed: true }),
            });

            const response = await PUT(request as never, {
                params: Promise.resolve({ id: 'not-a-number' }),
            });
            const payload = await response.json();

            expect(response.status).toBe(400);
            expect(payload.error.code).toBe('INVALID_ID');
            expect(mockTodoRepository.findById).not.toHaveBeenCalled();
        });

        it('returns 404 when todo is missing', async () => {
            mockTodoRepository.findById.mockResolvedValueOnce(null);

            const request = new Request('http://localhost/api/todos/9999', {
                method: 'PUT',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ completed: true }),
            });

            const response = await PUT(request as never, {
                params: Promise.resolve({ id: '9999' }),
            });
            const payload = await response.json();

            expect(response.status).toBe(404);
            expect(payload.error.code).toBe('NOT_FOUND');
            expect(mockTodoRepository.update).not.toHaveBeenCalled();
        });

        it('returns 400 for invalid payload', async () => {
            mockTodoRepository.findById.mockResolvedValueOnce({
                id: 5,
                title: 'Item',
                completed: false,
                createdAt: new Date('2026-04-16T10:00:00.000Z'),
                updatedAt: new Date('2026-04-16T10:00:00.000Z'),
            });

            const request = new Request('http://localhost/api/todos/5', {
                method: 'PUT',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ completed: 'yes' }),
            });

            const response = await PUT(request as never, {
                params: Promise.resolve({ id: '5' }),
            });
            const payload = await response.json();

            expect(response.status).toBe(400);
            expect(payload.error.code).toBe('VALIDATION_ERROR');
            expect(mockTodoRepository.update).not.toHaveBeenCalled();
        });
    });

    describe('DELETE /api/todos/[id]', () => {
        it('returns 200 and deleted id envelope when successful', async () => {
            mockTodoRepository.findById.mockResolvedValueOnce({
                id: 8,
                title: 'Delete me',
                completed: false,
                createdAt: new Date('2026-04-16T11:00:00.000Z'),
                updatedAt: new Date('2026-04-16T11:00:00.000Z'),
            });
            mockTodoRepository.deleteTodo.mockResolvedValueOnce({
                id: 8,
                title: 'Delete me',
                completed: false,
                createdAt: new Date('2026-04-16T11:00:00.000Z'),
                updatedAt: new Date('2026-04-16T11:05:00.000Z'),
            });

            const request = new Request('http://localhost/api/todos/8', {
                method: 'DELETE',
            });

            const response = await DELETE(request as never, {
                params: Promise.resolve({ id: '8' }),
            });
            const payload = await response.json();

            expect(response.status).toBe(200);
            expect(payload.data).toEqual({ success: true, id: 8 });
        });

        it('returns 400 for invalid id', async () => {
            const request = new Request('http://localhost/api/todos/nope', {
                method: 'DELETE',
            });

            const response = await DELETE(request as never, {
                params: Promise.resolve({ id: 'nope' }),
            });
            const payload = await response.json();

            expect(response.status).toBe(400);
            expect(payload.error.code).toBe('INVALID_ID');
        });

        it('returns 404 when target todo is missing', async () => {
            mockTodoRepository.findById.mockResolvedValueOnce(null);

            const request = new Request('http://localhost/api/todos/2000', {
                method: 'DELETE',
            });

            const response = await DELETE(request as never, {
                params: Promise.resolve({ id: '2000' }),
            });
            const payload = await response.json();

            expect(response.status).toBe(404);
            expect(payload.error.code).toBe('NOT_FOUND');
            expect(mockTodoRepository.deleteTodo).not.toHaveBeenCalled();
        });
    });
});
