import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Home from '@/app/page';

vi.mock('@/features/todos/TaskCaptureInput', () => ({
    TaskCaptureInput: () => <div data-testid="task-capture-input">TaskCaptureInput</div>,
}));

vi.mock('@/features/todos/TodoList', () => ({
    TodoList: () => <div data-testid="todo-list">TodoList</div>,
}));

describe('Home page', () => {
    it('renders heading, description, and core todo sections', () => {
        render(<Home />);

        expect(
            screen.getByRole('heading', {
                level: 1,
                name: 'Tasks',
            })
        ).toBeInTheDocument();

        expect(
            screen.getByText('Manage your daily tasks and stay organized.')
        ).toBeInTheDocument();

        expect(screen.getByTestId('task-capture-input')).toBeInTheDocument();
        expect(screen.getByTestId('todo-list')).toBeInTheDocument();
    });
});
