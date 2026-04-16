import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Todo } from '@prisma/client';
import { useSWRConfig } from 'swr';
import { useMutation } from '@/hooks/useMutation';
import { TodoItem } from '@/features/todos/TodoItem';
import { ApiResponse } from '@/lib/apiResponse';

vi.mock('swr', () => ({
    useSWRConfig: vi.fn(),
}));

vi.mock('@/hooks/useMutation', () => ({
    useMutation: vi.fn(),
}));

const mockTodo: Todo = {
    id: 1,
    title: 'Test task',
    completed: false,
    createdAt: new Date('2026-04-10T00:00:00.000Z'),
    updatedAt: new Date('2026-04-10T00:00:00.000Z'),
};

const completedTodo: Todo = {
    ...mockTodo,
    completed: true,
};

type MutationState<ReturnType, BodyType> = {
    data: ReturnType | null;
    loading: boolean;
    error: Error | null;
    execute: Mock<(body?: BodyType) => Promise<ReturnType>>;
};

const mutateMock = vi.fn();
const updateExecuteMock = vi.fn();
const deleteExecuteMock = vi.fn();

const updateMutationState: MutationState<ApiResponse<Todo>, { completed: boolean }> = {
    data: null,
    loading: false,
    error: null,
    execute: updateExecuteMock,
};

const deleteMutationState: MutationState<ApiResponse<{ success: boolean; id: number }>, void> = {
    data: null,
    loading: false,
    error: null,
    execute: deleteExecuteMock,
};

function mockTodoListResponse(todo: Todo): ApiResponse<Todo[]> {
    return { data: [todo] };
}

function setupMutationMocks() {
    (useSWRConfig as Mock).mockReturnValue({ mutate: mutateMock });
    (useMutation as Mock).mockImplementation(
        ({ method }: { method?: 'PUT' | 'DELETE' | 'POST' | 'PATCH' }) => {
            if (method === 'DELETE') {
                return deleteMutationState;
            }

            return updateMutationState;
        }
    );
}

describe('TodoItem', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        updateMutationState.loading = false;
        updateMutationState.error = null;
        updateMutationState.data = null;
        deleteMutationState.loading = false;
        deleteMutationState.error = null;
        deleteMutationState.data = null;
        setupMutationMocks();
    });

    it('renders task content, date, and action labels', () => {
        render(<TodoItem todo={mockTodo} />);

        expect(screen.getByText('Test task')).toBeInTheDocument();
        expect(screen.getByText('Apr 10, 2026')).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'Mark complete: Test task' })
        ).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'Delete task: Test task' })
        ).toBeInTheDocument();
    });

    it('renders the completed state label and strike-through styling', () => {
        render(<TodoItem todo={completedTodo} />);

        expect(
            screen.getByRole('button', { name: 'Mark incomplete: Test task' })
        ).toBeInTheDocument();
        expect(screen.getByText('Test task')).toHaveClass('line-through');
        expect(screen.getByText('Test task')).toHaveClass('text-calm-text-tertiary');
    });

    it('optimistically mutates the SWR todo list cache when toggling completion', async () => {
        const serverTodo = {
            ...mockTodo,
            completed: true,
            updatedAt: new Date('2026-04-11T00:00:00.000Z'),
        };

        updateExecuteMock.mockResolvedValue({ data: serverTodo });
        mutateMock.mockImplementation(async (key, updater, options) => {
            expect(key).toBe('/api/todos');
            const currentResponse = mockTodoListResponse(mockTodo);
            const optimisticResponse = options.optimisticData(currentResponse);

            expect(optimisticResponse).toEqual({
                data: [{ ...mockTodo, completed: true }],
            });
            expect(options.rollbackOnError).toBe(true);
            expect(options.revalidate).toBe(false);

            return updater(currentResponse);
        });

        render(<TodoItem todo={mockTodo} />);

        fireEvent.click(screen.getByRole('button', { name: 'Mark complete: Test task' }));

        await waitFor(() => {
            expect(updateExecuteMock).toHaveBeenCalledWith({ completed: true });
            expect(mutateMock).toHaveBeenCalledTimes(1);
        });
    });

    it('shows an update error and retries through the same action', async () => {
        updateExecuteMock
            .mockRejectedValueOnce(new Error('Network error'))
            .mockResolvedValueOnce({ data: { ...mockTodo, completed: true } });
        mutateMock.mockImplementation(async (_key, updater) => updater(mockTodoListResponse(mockTodo)));

        render(<TodoItem todo={mockTodo} />);

        fireEvent.click(screen.getByRole('button', { name: 'Mark complete: Test task' }));

        await waitFor(() => {
            expect(screen.getByText('Network error')).toBeInTheDocument();
        });

        fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

        await waitFor(() => {
            expect(updateExecuteMock).toHaveBeenCalledTimes(2);
            expect(screen.queryByText('Network error')).not.toBeInTheDocument();
        });
    });

    it('shows update error message from API envelope response', async () => {
        updateExecuteMock.mockResolvedValue({
            error: {
                code: 'UPDATE_ERROR',
                message: 'Task update rejected',
            },
        });
        mutateMock.mockImplementation(async (_key, updater) => updater(mockTodoListResponse(mockTodo)));

        render(<TodoItem todo={mockTodo} />);

        fireEvent.click(screen.getByRole('button', { name: 'Mark complete: Test task' }));

        await waitFor(() => {
            expect(screen.getByText('Task update rejected')).toBeInTheDocument();
        });
    });

    it('optimistically removes the todo from the SWR cache when deleting', async () => {
        deleteExecuteMock.mockResolvedValue({ data: { success: true, id: mockTodo.id } });
        mutateMock.mockImplementation(async (key, updater, options) => {
            expect(key).toBe('/api/todos');
            const currentResponse = mockTodoListResponse(mockTodo);
            const optimisticResponse = options.optimisticData(currentResponse);

            expect(optimisticResponse).toEqual({ data: [] });
            expect(options.rollbackOnError).toBe(true);
            expect(options.revalidate).toBe(false);

            return updater(currentResponse);
        });

        render(<TodoItem todo={mockTodo} />);

        fireEvent.click(screen.getByRole('button', { name: 'Delete task: Test task' }));

        await waitFor(() => {
            expect(deleteExecuteMock).toHaveBeenCalledTimes(1);
            expect(mutateMock).toHaveBeenCalledTimes(1);
        });
    });

    it('shows a delete error and keeps the row visible', async () => {
        deleteExecuteMock.mockRejectedValueOnce(new Error('Delete failed'));
        mutateMock.mockImplementation(async (_key, updater) => updater(mockTodoListResponse(mockTodo)));

        render(<TodoItem todo={mockTodo} />);

        fireEvent.click(screen.getByRole('button', { name: 'Delete task: Test task' }));

        await waitFor(() => {
            expect(screen.getByText('Delete failed')).toBeInTheDocument();
        });

        expect(screen.getByText('Test task')).toBeInTheDocument();
        expect(screen.getByText('Apr 10, 2026')).toBeInTheDocument();
    });

    it('falls back to default delete error when API error message is missing', async () => {
        deleteExecuteMock.mockResolvedValue({
            error: {
                code: 'DELETE_ERROR',
            },
        });
        mutateMock.mockImplementation(async (_key, updater) => updater(mockTodoListResponse(mockTodo)));

        render(<TodoItem todo={mockTodo} />);

        fireEvent.click(screen.getByRole('button', { name: 'Delete task: Test task' }));

        await waitFor(() => {
            expect(screen.getByText('Failed to delete task')).toBeInTheDocument();
        });
    });

    it('reflects loading states from mutation hooks', () => {
        updateMutationState.loading = true;
        deleteMutationState.loading = true;

        render(<TodoItem todo={mockTodo} />);

        expect(screen.getByText('updating...')).toBeInTheDocument();
        expect(
            screen.getByRole('button', { name: 'Mark complete: Test task' })
        ).toBeDisabled();
        expect(
            screen.getByRole('button', { name: 'Delete task: Test task' })
        ).toBeDisabled();
    });
});
