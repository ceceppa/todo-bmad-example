import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { TodoItem } from '@/features/todos/TodoItem';
import { Todo } from '@prisma/client';

// Mock todo data
const mockTodo: Todo = {
  id: 1,
  title: 'Test task',
  completed: false,
  createdAt: new Date('2026-04-10'),
  updatedAt: new Date('2026-04-10'),
};

const completedTodo: Todo = {
  ...mockTodo,
  completed: true,
};

describe('TodoItem Component', () => {
  describe('Rendering - Active Task', () => {
    it('should render active task with non-completed state', () => {
      render(<TodoItem todo={mockTodo} />);

      const title = screen.getByText('Test task');
      expect(title).toBeInTheDocument();
      expect(title).not.toHaveClass('line-through');
    });

    it('should display creation date in correct format', () => {
      render(<TodoItem todo={mockTodo} />);

      const date = screen.getByText('Apr 10, 2026');
      expect(date).toBeInTheDocument();
    });

    it('should have accessible completion button', () => {
      render(<TodoItem todo={mockTodo} />);

      const button = screen.getByRole('button', {
        name: /Mark complete: Test task/i,
      });
      expect(button).toBeInTheDocument();
      expect(button).not.toBeDisabled();
    });

    it('should render empty circle indicator for active task', () => {
      render(<TodoItem todo={mockTodo} />);

      const circles = screen.getByRole('button').querySelectorAll('.rounded-full') as NodeListOf<HTMLElement>;
      const emptyCircle = Array.from(circles).find((el) =>
        el.classList.contains('border-accent-primary')
      );

      expect(emptyCircle).toBeInTheDocument();
    });
  });

  describe('Rendering - Completed Task', () => {
    it('should render completed task with struck-through text', () => {
      render(<TodoItem todo={completedTodo} />);

      const title = screen.getByText('Test task');
      expect(title).toHaveClass('line-through');
      expect(title).toHaveClass('text-calm-text-tertiary');
    });

    it('should display checkmark indicator for completed task', () => {
      render(<TodoItem todo={completedTodo} />);

      const checkmark = screen.getByText('✓');
      expect(checkmark).toBeInTheDocument();
      expect(checkmark).toHaveClass('text-complete-text');
    });

    it('should have accessible button for toggling incomplete', () => {
      render(<TodoItem todo={completedTodo} />);

      const button = screen.getByRole('button', {
        name: /Mark incomplete: Test task/i,
      });
      expect(button).toBeInTheDocument();
    });
  });

  describe('Interaction - Completion Toggle', () => {
    it('should call onToggleComplete handler when button clicked', async () => {
      const mockHandler = vi.fn().mockResolvedValue(undefined);
      render(<TodoItem todo={mockTodo} onToggleComplete={mockHandler} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockHandler).toHaveBeenCalledWith(mockTodo.id, true);
      });
    });

    it('should prevent duplicate submissions while loading', async () => {
      const mockHandler = vi.fn(
        () =>
          new Promise((resolve) =>
            setTimeout(resolve, 100)
          )
      );
      render(<TodoItem todo={mockTodo} onToggleComplete={mockHandler} />);

      const button = screen.getByRole('button');

      fireEvent.click(button);
      fireEvent.click(button);
      fireEvent.click(button);

      await waitFor(() => {
        expect(mockHandler).toHaveBeenCalledTimes(1);
      });
    });

    it('should show loading state while updating', async () => {
      const mockHandler = vi.fn(
        () =>
          new Promise((resolve) =>
            setTimeout(resolve, 100)
          )
      );
      render(<TodoItem todo={mockTodo} onToggleComplete={mockHandler} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      const loadingText = screen.getByText('updating...');
      expect(loadingText).toBeInTheDocument();

      await waitFor(() => {
        expect(screen.queryByText('updating...')).not.toBeInTheDocument();
      });
    });

    it('should disable button during update', async () => {
      const mockHandler = vi.fn(
        () =>
          new Promise((resolve) =>
            setTimeout(resolve, 100)
          )
      );
      render(<TodoItem todo={mockTodo} onToggleComplete={mockHandler} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      expect(button).toBeDisabled();

      await waitFor(() => {
        expect(button).not.toBeDisabled();
      });
    });
  });

  describe('Keyboard Interaction', () => {
    it('should handle Enter key on button', async () => {
      const mockHandler = vi.fn().mockResolvedValue(undefined);
      render(<TodoItem todo={mockTodo} onToggleComplete={mockHandler} />);

      const button = screen.getByRole('button');
      fireEvent.keyDown(button, { key: 'Enter' });

      await waitFor(() => {
        expect(mockHandler).toHaveBeenCalled();
      });
    });

    it('should handle Space key on button', async () => {
      const mockHandler = vi.fn().mockResolvedValue(undefined);
      render(<TodoItem todo={mockTodo} onToggleComplete={mockHandler} />);

      const button = screen.getByRole('button');
      fireEvent.keyDown(button, { key: ' ' });

      await waitFor(() => {
        expect(mockHandler).toHaveBeenCalled();
      });
    });

    it('should prevent default Space key behavior', () => {
      const mockHandler = vi.fn().mockResolvedValue(undefined);
      render(<TodoItem todo={mockTodo} onToggleComplete={mockHandler} />);

      const button = screen.getByRole('button');
      const event = new KeyboardEvent('keydown', { key: ' ', bubbles: true });
      const preventDefaultSpy = vi.spyOn(event, 'preventDefault');

      button.dispatchEvent(event);

      expect(preventDefaultSpy).toHaveBeenCalled();
    });
  });

  describe('Error Handling', () => {
    it('should display error message when toggle fails', async () => {
      const mockHandler = vi.fn().mockRejectedValue(
        new Error('Network error')
      );
      render(<TodoItem todo={mockTodo} onToggleComplete={mockHandler} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      await waitFor(() => {
        expect(screen.getByText(/Network error/)).toBeInTheDocument();
      });
    });

    it('should show retry button when error occurs', async () => {
      const mockHandler = vi.fn().mockRejectedValue(
        new Error('Failed to complete')
      );
      render(<TodoItem todo={mockTodo} onToggleComplete={mockHandler} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      await waitFor(() => {
        const retryButton = screen.getByText('Retry');
        expect(retryButton).toBeInTheDocument();
      });
    });

    it('should attempt retry when retry button clicked', async () => {
      const mockHandler = vi
        .fn()
        .mockRejectedValueOnce(new Error('First attempt fails'))
        .mockResolvedValueOnce(undefined);

      render(<TodoItem todo={mockTodo} onToggleComplete={mockHandler} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      await waitFor(() => {
        const retryButton = screen.getByText('Retry');
        expect(retryButton).toBeInTheDocument();
      });

      const retryButton = screen.getByText('Retry');
      fireEvent.click(retryButton);

      await waitFor(() => {
        expect(mockHandler).toHaveBeenCalledTimes(2);
      });
    });

    it('should clear error state when retry succeeds', async () => {
      const mockHandler = vi
        .fn()
        .mockRejectedValueOnce(new Error('Failed'))
        .mockResolvedValueOnce(undefined);

      render(<TodoItem todo={mockTodo} onToggleComplete={mockHandler} />);

      const button = screen.getByRole('button');
      fireEvent.click(button);

      await waitFor(() => {
        expect(screen.getByText(/Failed/)).toBeInTheDocument();
      });

      const retryButton = screen.getByText('Retry');
      fireEvent.click(retryButton);

      await waitFor(() => {
        expect(screen.queryByText(/Failed/)).not.toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper aria-label for button', () => {
      render(<TodoItem todo={mockTodo} />);

      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('aria-label', 'Mark complete: Test task');
    });

    it('should have visible focus indicator', () => {
      render(<TodoItem todo={mockTodo} />);

      const button = screen.getByRole('button');
      expect(button).toHaveClass('focus:ring-2');
      expect(button).toHaveClass('focus:ring-accent-primary');
    });

    it('should communicate state beyond color alone', () => {
      // Test active state: empty circle, no strikethrough
      const { unmount } = render(<TodoItem todo={mockTodo} />);

      const circles = screen.getByRole('button').querySelectorAll('.rounded-full') as NodeListOf<HTMLElement>;
      expect(circles[0]).toHaveClass('border-accent-primary');
      expect(circles[0]).toHaveClass('bg-white');

      let title = screen.getByText('Test task');
      expect(title).not.toHaveClass('line-through');

      unmount();

      // Test completed state: checkmark, strikethrough
      render(<TodoItem todo={completedTodo} />);

      title = screen.getByText('Test task');
      expect(title).toHaveClass('line-through');
      expect(title).toHaveClass('text-calm-text-tertiary');

      // Verify the button reflects completed state
      const button = screen.getByRole('button', {
        name: /Mark incomplete/i,
      });
      expect(button).toBeInTheDocument();

      // Checkmark should be visible in completed button
      const checkmark = button.querySelector('span');
      expect(checkmark?.textContent).toBe('✓');
    });

    it('should have sufficient color contrast', () => {
      render(<TodoItem todo={mockTodo} />);

      const title = screen.getByText('Test task');
      expect(title).toHaveClass('text-calm-text');
    });
  });
});
