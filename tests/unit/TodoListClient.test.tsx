import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Todo } from '@prisma/client';
import { TodoListClient } from '@/features/todos/TodoListClient';

vi.mock('@/features/todos/TodoItem', () => ({
    TodoItem: ({ todo }: { todo: Todo }) => (
        <li data-testid="todo-item">{todo.title}</li>
    ),
}));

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

describe('TodoListClient', () => {
    it('renders one TodoItem per todo in order', () => {
        render(<TodoListClient todos={todos} />);

        expect(screen.getByRole('list', { name: 'Task list' })).toBeInTheDocument();

        const items = screen.getAllByTestId('todo-item');

        expect(items).toHaveLength(2);
        expect(items[0]).toHaveTextContent('First task');
        expect(items[1]).toHaveTextContent('Second task');
    });
});