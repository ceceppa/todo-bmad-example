'use client';

import { useCallback, useRef, useState } from 'react';
import { Todo } from '@prisma/client';
import { Button } from '@/components/ui/Button';
import { useMutation } from '@/hooks/useMutation';
import { ApiResponse } from '@/lib/apiResponse';

interface TodoItemProps {
  todo: Todo;
  onAnnounce?: (message: string) => void;
}

interface TodoPutRequest {
  completed: boolean
}

interface DeleteTodoResponse { success: boolean; id: number }

type TodoListResponse = ApiResponse<Todo[]>;
type TodoListSuccessResponse = Extract<TodoListResponse, { data: Todo[] }>;

function normalizeTodoListResponse(
  response?: TodoListResponse
): TodoListSuccessResponse {
  if (!response || !('data' in response) || !response.data) {
    return { data: [] };
  }

  return response;
}

function mapTodoListResponse(
  response: TodoListResponse | undefined,
  transform: (todos: Todo[]) => Todo[]
) {
  const normalizedResponse = normalizeTodoListResponse(response);

  return {
    data: transform(normalizedResponse.data),
  } satisfies ApiResponse<Todo[]>;
}

function replaceTodoInResponse(
  response: TodoListResponse | undefined,
  todoId: number,
  nextTodo: Todo
) {
  return mapTodoListResponse(response, (todos) =>
    todos.map((todo) => (todo.id === todoId ? nextTodo : todo))
  );
}

function removeTodoFromResponse(response: TodoListResponse | undefined, todoId: number) {
  return mapTodoListResponse(response, (todos) =>
    todos.filter((todo) => todo.id !== todoId)
  );
}

/**
 * TodoItem component - Displays a single todo item with Quiet Canvas styling
 * Shows title, completion state, and creation time
 * Supports interactive completion toggling and deletion with optimistic updates
 */
export function TodoItem({
  todo,
  onAnnounce,
}: TodoItemProps) {
  const [error, setError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const rowRef = useRef<HTMLLIElement>(null);
  const deleteButtonRef = useRef<HTMLButtonElement>(null);

  const updateTodo = useMutation<ApiResponse<Todo>, TodoPutRequest>({
    path: `api/todos/${todo.id}`,
    cacheKeyPath: 'api/todos',
    method: 'PUT',
  });

  const deleteTodo = useMutation<ApiResponse<DeleteTodoResponse>, void>({
    path: `api/todos/${todo.id}`,
    cacheKeyPath: 'api/todos',
    method: 'DELETE',
  });

  const formattedDate = new Date(todo.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const actionStatusMessage = updateTodo.loading
    ? `Updating task: ${todo.title}.`
    : deleteTodo.loading
      ? `Deleting task: ${todo.title}.`
      : null;

  const moveFocusAfterDelete = useCallback(() => {
    const listElement = rowRef.current?.parentElement;
    const focusableSelector = '[data-todo-action="toggle"], [data-todo-action="delete"]';
    const currentIndex = listElement && deleteButtonRef.current
      ? Array.from(listElement.querySelectorAll<HTMLElement>(focusableSelector)).indexOf(deleteButtonRef.current)
      : -1;

    requestAnimationFrame(() => {
      const nextActions = listElement
        ? Array.from(listElement.querySelectorAll<HTMLElement>(focusableSelector))
        : [];
      const nextTarget = currentIndex >= 0
        ? nextActions[Math.min(currentIndex, nextActions.length - 1)] ?? nextActions[Math.max(currentIndex - 1, 0)]
        : nextActions[0];

      if (nextTarget) {
        nextTarget.focus();
        return;
      }

      document.getElementById('task-input')?.focus();
    });
  }, []);

  const handleToggleComplete = useCallback(async () => {
    if (updateTodo.loading) return; // Prevent duplicate submissions

    const newCompletedState = !todo.completed;
    const optimisticTodo = { ...todo, completed: newCompletedState };

    try {
      setError(null);

      const result = await updateTodo.execute(
        { completed: newCompletedState },
        {
          optimisticData: (currentResponse?: TodoListResponse) =>
            replaceTodoInResponse(currentResponse, todo.id, optimisticTodo),
          populateCache: (
            updatedResponse: ApiResponse<Todo>,
            currentData: unknown
          ) => {
            const currentResponse = currentData as TodoListResponse | undefined;

            if (!updatedResponse || 'error' in updatedResponse) {
              throw new Error(updatedResponse?.error?.message ?? 'Failed to update task');
            }

            return replaceTodoInResponse(currentResponse, todo.id, updatedResponse.data);
          },
          rollbackOnError: true,
          revalidate: false,
        }
      );

      if (!result || 'error' in result) {
        throw new Error(result?.error?.message ?? 'Failed to update task');
      }

      onAnnounce?.(
        `${newCompletedState ? 'Completed' : 'Reopened'} task: ${todo.title}.`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update task. Try again?'
      );
    }
  }, [onAnnounce, todo, updateTodo]);

  const handleRetry = useCallback(() => {
    handleToggleComplete();
  }, [handleToggleComplete]);

  const handleDelete = useCallback(async () => {
    if (deleteTodo.loading) return; // Prevent duplicate submissions

    try {
      setDeleteError(null);

      const result = await deleteTodo.execute(
        undefined,
        {
          optimisticData: (currentResponse?: TodoListResponse) =>
            removeTodoFromResponse(currentResponse, todo.id),
          populateCache: (
            deletedResponse: ApiResponse<DeleteTodoResponse>,
            currentData: unknown
          ) => {
            const currentResponse = currentData as TodoListResponse | undefined;

            if (!deletedResponse || 'error' in deletedResponse) {
              throw new Error(deletedResponse?.error?.message ?? 'Failed to delete task');
            }

            return removeTodoFromResponse(currentResponse, todo.id);
          },
          rollbackOnError: true,
          revalidate: false,
        }
      );

      if (!result || 'error' in result) {
        throw new Error(result?.error?.message ?? 'Failed to delete task');
      }

      moveFocusAfterDelete();
      onAnnounce?.(`Deleted task: ${todo.title}.`);
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : 'Failed to delete task. Try again?'
      );
    }
  }, [deleteTodo, moveFocusAfterDelete, onAnnounce, todo.id, todo.title]);

  const handleDeleteRetry = useCallback(() => {
    handleDelete();
  }, [handleDelete]);

  return (
    <li
      ref={rowRef}
      className="flex items-start gap-4 px-4 py-5 transition-colors hover:bg-surface-alt md:px-6 md:py-6"
    >
      {/* Completion control - keyboard accessible button */}
      <Button
        onClick={handleToggleComplete}
        isLoading={updateTodo.loading}
        variant="tertiary"
        aria-pressed={todo.completed}
        aria-label={`${todo.completed ? 'Mark incomplete' : 'Mark complete'}: ${todo.title}`}
        title={todo.completed ? 'Mark incomplete' : 'Mark complete'}
        data-todo-action="toggle"
        className="mt-1 h-11 w-11 flex-shrink-0 rounded-full p-0"
      >
        {/* Completion indicator - visual treatment beyond color with non-color cues */}
        {todo.completed ? (
          <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border-2 border-complete-text bg-complete-bg">
            <span className="text-complete-text text-sm font-semibold">✓</span>
          </div>
        ) : (
          <div className="h-6 w-6 flex-shrink-0 rounded-full border-2 border-accent-primary bg-white"></div>
        )}
      </Button>

      {/* Todo content - generous spacing and hierarchy */}
      <div className="flex-1 min-w-0 py-1">
        <p
          className={`text-base leading-relaxed transition-all md:text-lg ${todo.completed
            ? 'text-complete-text line-through'
            : 'text-calm-text'
            }`}
        >
          {todo.title}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-calm-text-secondary md:mt-2">
          <span>{formattedDate}</span>
          <span
            className={`rounded-full border px-2 py-1 text-xs font-medium ${todo.completed
              ? 'border-complete-text/50 bg-complete-bg text-[#1b3f33]'
              : 'border-calm bg-surface text-calm-text'
              }`}
          >
            {todo.completed ? 'Completed' : 'Active'}
          </span>
        </div>

        <p
          className="mt-2 text-sm text-calm-text-secondary"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {actionStatusMessage}
        </p>

        {/* Error message with retry option */}
        {error && (
          <div
            className="mt-2 flex flex-wrap items-center gap-2 rounded-md border border-error-text/20 bg-error-bg px-3 py-2 text-sm text-calm-text"
            role="alert"
          >
            <span>{error}</span>
            <Button
              onClick={handleRetry}
              variant="secondary"
              disabled={updateTodo.loading}
              aria-label={`Retry status update for: ${todo.title}`}
              className="px-3 py-2 text-sm"
            >
              Retry
            </Button>
          </div>
        )}

        {/* Delete error message with retry option */}
        {deleteError && (
          <div
            className="mt-2 flex flex-wrap items-center gap-2 rounded-md border border-error-text/20 bg-error-bg px-3 py-2 text-sm text-calm-text"
            role="alert"
          >
            <span>{deleteError}</span>
            <Button
              onClick={handleDeleteRetry}
              variant="secondary"
              disabled={deleteTodo.loading}
              aria-label={`Retry delete for: ${todo.title}`}
              className="px-3 py-2 text-sm"
            >
              Retry
            </Button>
          </div>
        )}
      </div>

      {/* Delete control - visually restrained, secondary action */}
      <Button
        ref={deleteButtonRef}
        onClick={handleDelete}
        isLoading={deleteTodo.loading}
        disabled={deleteTodo.loading}
        variant="secondary"
        aria-label={`Delete task: ${todo.title}`}
        title="Delete task"
        data-todo-action="delete"
        className="mt-1 h-11 w-11 flex-shrink-0 px-0 py-0 text-lg text-calm-text-secondary hover:text-error-text"
      >
        ×
      </Button>
    </li>
  );
}
