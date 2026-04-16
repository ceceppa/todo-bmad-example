import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EmptyState } from '@/features/todos/EmptyState';
import { TodoListErrorState } from '@/features/todos/TodoListErrorState';

describe('EmptyState', () => {
    beforeEach(() => {
        document.body.innerHTML = '';
    });

    it('focuses the task input when the call-to-action is clicked', () => {
        const input = document.createElement('input');
        input.id = 'task-input';
        input.scrollIntoView = vi.fn();
        document.body.appendChild(input);

        render(<EmptyState />);

        fireEvent.click(screen.getByRole('button', { name: 'Add your first task' }));

        expect(document.activeElement).toBe(input);
        expect(input.scrollIntoView).toHaveBeenCalledWith({
            behavior: 'smooth',
            block: 'center',
        });
    });
});

describe('TodoListErrorState', () => {
    beforeEach(() => {
        Object.defineProperty(window, 'location', {
            configurable: true,
            value: {
                reload: vi.fn(),
            },
        });
    });

    it('renders the error message and retries by reloading the page', () => {
        render(<TodoListErrorState message="Could not reach the server" />);

        expect(screen.getByText('Could not load tasks')).toBeInTheDocument();
        expect(screen.getByText('Could not reach the server')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Retry loading tasks' }));

        expect(window.location.reload).toHaveBeenCalledTimes(1);
    });
});