import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, type Mock, vi } from 'vitest';
import { Todo } from '@prisma/client';
import { useFetch } from '@/hooks/useFetch';
import { TodoList } from '@/features/todos/TodoList';

vi.mock('@/hooks/useFetch', () => ({
    useFetch: vi.fn(),
}));

vi.mock('@/features/todos/EmptyState', () => ({
    EmptyState: () => <div data-testid="empty-state">EmptyState</div>,
}));

vi.mock('@/features/todos/TodoListErrorState', () => ({
    TodoListErrorState: ({ message }: { message: string }) => (
        <div data-testid="error-state">{message}</div>
    ),
}));

vi.mock('@/features/todos/TodoListClient', () => ({
    TodoListClient: ({ todos }: { todos: Todo[] }) => (
        <div data-testid="todo-list-client">{todos.map((todo) => todo.title).join(', ')}</div>
    ),
}));

const mockedUseFetch = useFetch as Mock;

const todos: Todo[] = [
    {
        id: 1,
        title: 'First task',
        completed: false,
        createdAt: new Date('2026-04-10T00:00:00.000Z'),
        updatedAt: new Date('2026-04-10T00:00:00.000Z'),
    },
    {
        id: 2,
        title: 'Second task',
        completed: true,
        createdAt: new Date('2026-04-11T00:00:00.000Z'),
        updatedAt: new Date('2026-04-11T00:00:00.000Z'),
    },
];

describe('TodoList', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('shows the loading state while fetching with no data', () => {
        mockedUseFetch.mockReturnValue({
            data: null,
            loading: true,
            error: null,
        });

        render(<TodoList />);

        expect(screen.getByText('Loading tasks...')).toBeInTheDocument();
    });

    it('shows the error state when the fetch hook returns an error', () => {
        mockedUseFetch.mockReturnValue({
            data: null,
            loading: false,
            error: new Error('Network failed'),
        });

        render(<TodoList />);

        expect(screen.getByTestId('error-state')).toHaveTextContent('Network failed');
    });

    it('shows the error state when the API envelope contains an error', () => {
        mockedUseFetch.mockReturnValue({
            data: {
                error: {
                    code: 'FETCH_ERROR',
                    message: 'Envelope error',
                },
            },
            loading: false,
            error: null,
        });

        render(<TodoList />);

        expect(screen.getByTestId('error-state')).toHaveTextContent('Envelope error');
    });

    it('shows the empty state when no todos are returned', () => {
        mockedUseFetch.mockReturnValue({
            data: { data: [] },
            loading: false,
            error: null,
        });

        render(<TodoList />);

        expect(screen.getByTestId('empty-state')).toBeInTheDocument();
    });

    it('renders the todo list client when todos are available', () => {
        mockedUseFetch.mockReturnValue({
            data: { data: todos },
            loading: false,
            error: null,
        });

        render(<TodoList />);

        expect(screen.getByTestId('todo-list-client')).toHaveTextContent('First task, Second task');
    });
});