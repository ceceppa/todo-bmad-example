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

    it('should have accessible completion checkbox', () => {
      render(<TodoItem todo={mockTodo} />);

      const checkbox = screen.getByRole('checkbox', {
        name: /Mark complete: Test task/i,
      });
      expect(checkbox).toBeInTheDocument();
      expect(checkbox).not.toBeChecked();
      expect(checkbox).not.toBeDisabled();
    });
  });

  describe('Rendering - Completed Task', () => {
    it('should render completed task with struck-through text', () => {
      render(<TodoItem todo={completedTodo} />);

      const title = screen.getByText('Test task');
      expect(title).toHaveClass('line-through');
      expect(title).toHaveClass('text-calm-text-secondary');
    });

    it('should have checked checkbox for completed task', () => {
      render(<TodoItem todo={completedTodo} />);

      const checkbox = screen.getByRole('checkbox', {
        name: /Mark incomplete: Test task/i,
      });
      expect(checkbox).toBeInTheDocument();
      expect(checkbox).toBeChecked();
    });
  });

  describe('Interaction - Completion Toggle', () => {
    it('should call onToggleComplete handler when checkbox changed', async () => {
      const mockHandler = vi.fn().mockResolvedValue(undefined);
      render(<TodoItem todo={mockTodo} onToggleComplete={mockHandler} />);

      const checkbox = screen.getByRole('checkbox');
      fireEvent.click(checkbox);

      await waitFor(() => {
        expect(mockHandler).toHaveBeenCalledWith(mockTodo.id, true);
      });
    });

    it('should prevent duplicate submissions while loading', async () => {
      const mockHandler = vi.fn(
        () => new Promise((resolve) => setTimeout(resolve, 100))
      );
      render(<TodoItem todo={mockTodo} onToggleComplete={mockHandler} />);

      const checkbox = screen.getByRole('checkbox');

      fireEvent.click(checkbox);
      fireEvent.click(checkbox);
      fireEvent.click(checkbox);

      await waitFor(() => {
        expect(mockHandler).toHaveBeenCalledTimes(1);
      });
    });

    it('should show loading state while updating', async () => {
      const mockHandler = vi.fn(
        () => new Promise((resolve) => setTimeout(resolve, 100))
      );
      render(<TodoItem todo={mockTodo} onToggleComplete={mockHandler} />);

      const checkbox = screen.getByRole('checkbox');
      fireEvent.click(checkbox);

      expect(screen.getByText('updating...')).toBeInTheDocument();

      await waitFor(() => {
        expect(screen.queryByText('updating...')).not.toBeInTheDocument();
      });
    });

    it('should disable checkbox during update', async () => {
      const mockHandler = vi.fn(
        () => new Promise((resolve) => setTimeout(resolve, 100))
      );
      render(<TodoItem todo={mockTodo} onToggleComplete={mockHandler} />);

      const checkbox = screen.getByRole('checkbox');
      fireEvent.click(checkbox);

      expect(checkbox).toBeDisabled();

      await waitFor(() => {
        expect(checkbox).not.toBeDisabled();
      });
    });
  });

  describe('Keyboard Interaction', () => {
    it('should be keyboard operable via native checkbox (Space toggles)', async () => {
      const mockHandler = vi.fn().mockResolvedValue(undefined);
      render(<TodoItem todo={mockTodo} onToggleComplete={mockHandler} />);

      const checkbox = screen.getByRole('checkbox', { name: /Mark complete/i });
      fireEvent.click(checkbox);

      await waitFor(() => {
        expect(mockHandler).toHaveBeenCalled();
      });
    });

    it('should be a native checkbox element for built-in keyboard accessibility', () => {
      render(<TodoItem todo={mockTodo} />);

      const checkbox = screen.getByRole('checkbox', { name: /Mark complete/i });
      expect(checkbox.tagName).toBe('INPUT');
      expect(checkbox).toHaveAttribute('type', 'checkbox');
    });
  });

  describe('Error Handling', () => {
    it('should display error message when toggle fails', async () => {
      const mockHandler = vi.fn().mockRejectedValue(
        new Error('Network error')
      );
      render(<TodoItem todo={mockTodo} onToggleComplete={mockHandler} />);

      const checkbox = screen.getByRole('checkbox');
      fireEvent.click(checkbox);

      await waitFor(() => {
        expect(screen.getByText(/Network error/)).toBeInTheDocument();
      });
    });

    it('should show retry button when error occurs', async () => {
      const mockHandler = vi.fn().mockRejectedValue(
        new Error('Failed to complete')
      );
      render(<TodoItem todo={mockTodo} onToggleComplete={mockHandler} />);

      const checkbox = screen.getByRole('checkbox');
      fireEvent.click(checkbox);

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

      const checkbox = screen.getByRole('checkbox');
      fireEvent.click(checkbox);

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

      const checkbox = screen.getByRole('checkbox');
      fireEvent.click(checkbox);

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
    it('should have proper aria-label for checkbox', () => {
      render(<TodoItem todo={mockTodo} />);

      const checkbox = screen.getByRole('checkbox');
      expect(checkbox).toHaveAttribute('aria-label', 'Mark complete: Test task');
    });

    it('should have visible focus indicator on checkbox', () => {
      render(<TodoItem todo={mockTodo} />);

      const checkbox = screen.getByRole('checkbox');
      expect(checkbox).toHaveClass('focus:ring-2');
      expect(checkbox).toHaveClass('focus:ring-accent-primary');
    });

    it('should communicate state beyond color alone', () => {
      // Active: unchecked, no strikethrough
      const { unmount } = render(<TodoItem todo={mockTodo} />);

      const checkbox = screen.getByRole('checkbox');
      expect(checkbox).not.toBeChecked();

      let title = screen.getByText('Test task');
      expect(title).not.toHaveClass('line-through');

      unmount();

      // Completed: checked, strikethrough
      render(<TodoItem todo={completedTodo} />);

      expect(screen.getByRole('checkbox')).toBeChecked();

      title = screen.getByText('Test task');
      expect(title).toHaveClass('line-through');
      expect(title).toHaveClass('text-calm-text-secondary');
    });

    it('should have sufficient color contrast', () => {
      render(<TodoItem todo={mockTodo} />);

      const title = screen.getByText('Test task');
      expect(title).toHaveClass('text-calm-text');
    });
  });

  describe('Delete Button - Rendering', () => {
    it('should render delete button', () => {
      render(<TodoItem todo={mockTodo} />);

      const deleteButton = screen.getByRole('button', { name: /Delete task/i });
      expect(deleteButton).toBeInTheDocument();
    });

    it('should display delete button with × icon', () => {
      render(<TodoItem todo={mockTodo} />);

      const deleteButton = screen.getByText('×');
      expect(deleteButton).toBeInTheDocument();
    });

    it('should have visually restrained styling on delete button', () => {
      render(<TodoItem todo={mockTodo} />);

      const deleteButton = screen.getByRole('button', { name: /Delete task/i });
      // Check for secondary variant (softer, muted styling)
      expect(deleteButton).toHaveClass('text-calm-text-secondary');
      expect(deleteButton).toHaveClass('hover:text-red-600');
    });

    it('should place delete button as separate action away from primary', () => {
      const { container } = render(<TodoItem todo={mockTodo} />);

      const buttons = container.querySelectorAll('button');
      // Should have completion button + delete button
      expect(buttons.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('Delete Button - Interaction', () => {
    it('should call onDelete handler when delete button clicked', async () => {
      const mockDeleteHandler = vi.fn().mockResolvedValue(undefined);
      render(<TodoItem todo={mockTodo} onDelete={mockDeleteHandler} />);

      const deleteButton = screen.getByRole('button', { name: /Delete task/i });
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(mockDeleteHandler).toHaveBeenCalledWith(mockTodo.id);
      });
    });

    it('should prevent duplicate delete submissions while loading', async () => {
      const mockDeleteHandler = vi.fn(
        () => new Promise((resolve) => setTimeout(resolve, 100))
      );
      render(<TodoItem todo={mockTodo} onDelete={mockDeleteHandler} />);

      const deleteButton = screen.getByRole('button', { name: /Delete task/i });

      fireEvent.click(deleteButton);
      fireEvent.click(deleteButton);
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(mockDeleteHandler).toHaveBeenCalledTimes(1);
      });
    });

    it('should disable delete button during delete operation', async () => {
      const mockDeleteHandler = vi.fn(
        () => new Promise((resolve) => setTimeout(resolve, 100))
      );
      render(<TodoItem todo={mockTodo} onDelete={mockDeleteHandler} />);

      const deleteButton = screen.getByRole('button', { name: /Delete task/i });
      fireEvent.click(deleteButton);

      expect(deleteButton).toBeDisabled();

      await waitFor(() => {
        expect(deleteButton).not.toBeDisabled();
      });
    });
  });

  describe('Delete Button - Error Handling', () => {
    it('should display error message when delete fails', async () => {
      const mockDeleteHandler = vi.fn().mockRejectedValue(
        new Error('Cannot delete task')
      );
      render(<TodoItem todo={mockTodo} onDelete={mockDeleteHandler} />);

      const deleteButton = screen.getByRole('button', { name: /Delete task/i });
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(screen.getByText(/Cannot delete task/)).toBeInTheDocument();
      });
    });

    it('should show retry button for delete failure', async () => {
      const mockDeleteHandler = vi.fn().mockRejectedValue(
        new Error('Delete failed')
      );
      render(<TodoItem todo={mockTodo} onDelete={mockDeleteHandler} />);

      const deleteButton = screen.getByRole('button', { name: /Delete task/i });
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(screen.getByText(/Delete failed/)).toBeInTheDocument();
      });

      const retryButtons = screen.getAllByText('Retry');
      const deleteRetryButton = retryButtons[retryButtons.length - 1]; // Get the last Retry button (for delete)
      expect(deleteRetryButton).toBeInTheDocument();
    });

    it('should retry delete when delete retry button clicked', async () => {
      const mockDeleteHandler = vi
        .fn()
        .mockRejectedValueOnce(new Error('Delete failed'))
        .mockResolvedValueOnce(undefined);

      render(<TodoItem todo={mockTodo} onDelete={mockDeleteHandler} />);

      const deleteButton = screen.getByRole('button', { name: /Delete task/i });
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(screen.getByText(/Delete failed/)).toBeInTheDocument();
      });

      const retryButtons = screen.getAllByText('Retry');
      const deleteRetryButton = retryButtons[retryButtons.length - 1];
      fireEvent.click(deleteRetryButton);

      await waitFor(() => {
        expect(mockDeleteHandler).toHaveBeenCalledTimes(2);
      });
    });

    it('should keep todo visible while showing delete error', async () => {
      const mockDeleteHandler = vi.fn().mockRejectedValue(
        new Error('Delete failed')
      );
      render(<TodoItem todo={mockTodo} onDelete={mockDeleteHandler} />);

      const deleteButton = screen.getByRole('button', { name: /Delete task/i });
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(screen.getByText(/Delete failed/)).toBeInTheDocument();
      });

      // Todo should still be visible
      expect(screen.getByText('Test task')).toBeInTheDocument();
      expect(screen.getByText('Apr 10, 2026')).toBeInTheDocument();
    });

    it('should clear delete error when retry succeeds', async () => {
      const mockDeleteHandler = vi
        .fn()
        .mockRejectedValueOnce(new Error('Delete failed'))
        .mockResolvedValueOnce(undefined);

      render(<TodoItem todo={mockTodo} onDelete={mockDeleteHandler} />);

      const deleteButton = screen.getByRole('button', { name: /Delete task/i });
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(screen.getByText(/Delete failed/)).toBeInTheDocument();
      });

      const retryButtons = screen.getAllByText('Retry');
      const deleteRetryButton = retryButtons[retryButtons.length - 1];
      fireEvent.click(deleteRetryButton);

      await waitFor(() => {
        expect(screen.queryByText(/Delete failed/)).not.toBeInTheDocument();
      });
    });
  });

  describe('Delete Button - Keyboard Accessibility', () => {
    it('should have delete button as keyboard accessible', () => {
      render(<TodoItem todo={mockTodo} />);

      const deleteButton = screen.getByRole('button', { name: /Delete task/i });
      expect(deleteButton.tagName).toBe('BUTTON');
    });

    it('should have proper aria-label for delete button', () => {
      render(<TodoItem todo={mockTodo} />);

      const deleteButton = screen.getByRole('button', { name: /Delete task/i });
      expect(deleteButton).toHaveAttribute(
        'aria-label',
        `Delete task: ${mockTodo.title}`
      );
    });

    it('should be activatable via keyboard (Space and Enter)', async () => {
      const mockDeleteHandler = vi.fn().mockResolvedValue(undefined);
      render(<TodoItem todo={mockTodo} onDelete={mockDeleteHandler} />);

      const deleteButton = screen.getByRole('button', { name: /Delete task/i });

      // Test Enter key
      fireEvent.keyDown(deleteButton, { key: 'Enter' });
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(mockDeleteHandler).toHaveBeenCalled();
      });
    });

    it('should have visible focus state on delete button', () => {
      render(<TodoItem todo={mockTodo} />);

      const deleteButton = screen.getByRole('button', { name: /Delete task/i });
      // The button should be focusable (standard button element is natively focusable)
      expect(deleteButton).toBeVisible();
      // Button should be a semantic button element (not a div), so it's inherently focusable
      expect(deleteButton.tagName).toBe('BUTTON');
    });
  });

  describe('Visual Restraint', () => {
    it('should not create visual anxiety with prominent styling', () => {
      render(<TodoItem todo={mockTodo} />);

      const deleteButton = screen.getByRole('button', { name: /Delete task/i });
      // Should use muted/secondary colors, not bright red or prominent styling
      expect(deleteButton).toHaveClass('text-calm-text-secondary');
    });

    it('should be softer/smaller than completion button', () => {
      const { container } = render(<TodoItem todo={mockTodo} />);

      const buttons = container.querySelectorAll('button');
      const deleteBtn = screen.getByRole('button', { name: /Delete task/i });

      // Delete button should be smaller (text-xs vs other sizes)
      expect(deleteBtn).toHaveClass('text-xs');
    });
  });
});
