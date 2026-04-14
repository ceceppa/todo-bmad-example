'use client';

import { useState, useCallback } from 'react';
import { Todo } from '@prisma/client';
import { Button } from '@/components/ui/Button';
import { useFetch } from '@/hooks/useFetch';
import { ApiResponse } from '@/lib/apiResponse';

interface TodoItemProps {
  todo: Todo;
  onDelete?: (id: number) => Promise<void>;
  onMutationSuccess?: () => Promise<void> | void;
}

interface TodoPutRequest {
  completed: boolean
}

interface DeleteTodoResponse { success: boolean; id: number }

/**
 * TodoItem component - Displays a single todo item with Quiet Canvas styling
 * Shows title, completion state, and creation time
 * Supports interactive completion toggling and deletion with optimistic updates
 */
export function TodoItem({
  todo: initialTodo,
  onMutationSuccess,
}: TodoItemProps) {
  const [todo, setTodo] = useState(initialTodo);
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const updateTodo = useFetch<ApiResponse<Todo>, TodoPutRequest>({
    path: `/todos/${todo.id}`,
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  const deleteTodo = useFetch<ApiResponse<DeleteTodoResponse>>({
    path: `/todos/${todo.id}`,
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  const formattedDate = new Date(todo.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const handleToggleComplete = useCallback(async () => {
    if (isLoading) return; // Prevent duplicate submissions

    const previousTodo = todo;
    const newCompletedState = !todo.completed;

    try {
      setError(null);
      setIsLoading(true);

      // Optimistic update
      setTodo({ ...todo, completed: newCompletedState });

      // Call parent handler if provided
      const result = await updateTodo.refetch({
        completed: newCompletedState
      });

      if (result.error) {
        throw result.error;
      }

      if (!result.data || 'error' in result.data) {
        throw new Error(result.data?.error?.message || 'Failed to update task');
      }

      setTodo(result.data.data);

      await onMutationSuccess?.();
    } catch (err) {
      // Revert optimistic update on error
      setTodo(previousTodo);
      setError(
        err instanceof Error ? err.message : 'Failed to update task. Try again?'
      );
    } finally {
      setIsLoading(false);
    }
  }, [todo, isLoading, onMutationSuccess, updateTodo]);

  const handleRetry = useCallback(() => {
    handleToggleComplete();
  }, [handleToggleComplete]);

  const handleDelete = useCallback(async () => {
    if (isDeleting) return; // Prevent duplicate submissions

    try {
      setDeleteError(null);
      setIsDeleting(true);

      const result = await deleteTodo.refetch();

      if (result.error) {
        throw result.error;
      }

      if (!result.data || 'error' in result.data) {
        throw new Error(result.data?.error?.message || 'Failed to delete task');
      }

      setIsDeleted(true);
      await onMutationSuccess?.();
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : 'Failed to delete task. Try again?'
      );
    } finally {
      setIsDeleting(false);
    }
  }, [todo.id, isDeleting, onMutationSuccess, deleteTodo]);

  const handleDeleteRetry = useCallback(() => {
    handleDelete();
  }, [handleDelete]);

  if (isDeleted) {
    return null;
  }

  return (
    <div className="flex items-start gap-4 px-4 md:px-6 py-5 md:py-6 border-b border-subtle last:border-b-0 transition-colors hover:bg-surface-alt">
      {/* Completion control - keyboard accessible button */}
      <Button
        onClick={handleToggleComplete}
        isLoading={isLoading}
        variant="tertiary"
        aria-label={`${todo.completed ? 'Mark incomplete' : 'Mark complete'}: ${todo.title}`}
        title={todo.completed ? 'Mark incomplete' : 'Mark complete'}
        className="flex-shrink-0 mt-1 p-1 min-h-auto min-w-auto"
      >
        {/* Completion indicator - visual treatment beyond color with non-color cues */}
        {todo.completed ? (
          <div className="w-6 h-6 bg-complete-bg rounded-full border-2 border-complete-text flex items-center justify-center flex-shrink-0">
            <span className="text-complete-text text-sm font-semibold">✓</span>
          </div>
        ) : (
          <div className="w-6 h-6 bg-white rounded-full border-2 border-accent-primary flex-shrink-0"></div>
        )}
      </Button>

      {/* Todo content - generous spacing and hierarchy */}
      <div className="flex-1 min-w-0 py-1">
        <p
          className={`text-base md:text-lg leading-relaxed transition-all ${todo.completed
            ? 'text-calm-text-tertiary line-through'
            : 'text-calm-text'
            }`}
        >
          {todo.title}
        </p>
        <p className="text-sm text-calm-text-tertiary mt-1.5 md:mt-2">
          {formattedDate}
          {isLoading && <span className="ml-2">updating...</span>}
        </p>

        {/* Error message with retry option */}
        {error && (
          <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
            <span>{error}</span>
            <Button
              onClick={handleRetry}
              variant="secondary"
              disabled={isLoading}
              className="ml-2 px-3 py-1 min-h-auto text-sm"
            >
              Retry
            </Button>
          </div>
        )}

        {/* Delete error message with retry option */}
        {deleteError && (
          <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
            <span>{deleteError}</span>
            <Button
              onClick={handleDeleteRetry}
              variant="secondary"
              disabled={isDeleting}
              className="ml-2 px-3 py-1 min-h-auto text-sm"
            >
              Retry
            </Button>
          </div>
        )}
      </div>

      {/* Delete control - visually restrained, secondary action */}
      <Button
        onClick={handleDelete}
        isLoading={isDeleting}
        disabled={deleteError ? false : undefined}
        variant="secondary"
        aria-label={`Delete task: ${todo.title}`}
        title="Delete task"
        className="flex-shrink-0 mt-1 px-2 py-1 min-h-auto text-xs text-calm-text-secondary hover:text-red-600"
      >
        ×
      </Button>
    </div>
  );
}
