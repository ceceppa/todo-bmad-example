'use client';

import { useCallback, useMemo, useState } from 'react';
import { useSWRConfig } from 'swr';
import { Todo } from '@prisma/client';
import { Button } from '@/components/ui/Button';
import { useMutation } from '@/hooks/useMutation';
import { buildApiUrl } from '@/lib/apiClient';
import { ApiResponse } from '@/lib/apiResponse';

interface TodoItemProps {
  todo: Todo;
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
}: TodoItemProps) {
  const [error, setError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const { mutate } = useSWRConfig();
  const todosCacheKey = useMemo(() => buildApiUrl('api/todos'), []);

  const updateTodo = useMutation<ApiResponse<Todo>, TodoPutRequest>({
    path: `api/todos/${todo.id}`,
    method: 'PUT',
    revalidatePaths: ['api/todos'],
  });

  const deleteTodo = useMutation<ApiResponse<DeleteTodoResponse>, void>({
    path: `api/todos/${todo.id}`,
    method: 'DELETE',
    revalidatePaths: ['api/todos'],
  });

  const formattedDate = new Date(todo.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const handleToggleComplete = useCallback(async () => {
    if (updateTodo.loading) return; // Prevent duplicate submissions

    const newCompletedState = !todo.completed;
    const optimisticTodo = { ...todo, completed: newCompletedState };

    try {
      setError(null);

      await mutate(
        todosCacheKey,
        async (currentResponse?: TodoListResponse) => {
          const result = await updateTodo.execute({
            completed: newCompletedState,
          });

          if (!result || 'error' in result) {
            throw new Error(result?.error?.message ?? 'Failed to update task');
          }

          return replaceTodoInResponse(currentResponse, todo.id, result.data);
        },
        {
          optimisticData: (currentResponse?: TodoListResponse) =>
            replaceTodoInResponse(currentResponse, todo.id, optimisticTodo),
          rollbackOnError: true,
          revalidate: false,
        }
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update task. Try again?'
      );
    }
  }, [mutate, todo, todosCacheKey, updateTodo]);

  const handleRetry = useCallback(() => {
    handleToggleComplete();
  }, [handleToggleComplete]);

  const handleDelete = useCallback(async () => {
    if (deleteTodo.loading) return; // Prevent duplicate submissions

    try {
      setDeleteError(null);

      await mutate(
        todosCacheKey,
        async (currentResponse?: TodoListResponse) => {
          const result = await deleteTodo.execute();

          if (!result || 'error' in result) {
            throw new Error(result?.error?.message ?? 'Failed to delete task');
          }

          return removeTodoFromResponse(currentResponse, todo.id);
        },
        {
          optimisticData: (currentResponse?: TodoListResponse) =>
            removeTodoFromResponse(currentResponse, todo.id),
          rollbackOnError: true,
          revalidate: false,
        }
      );
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : 'Failed to delete task. Try again?'
      );
    }
  }, [deleteTodo, mutate, todo.id, todosCacheKey]);

  const handleDeleteRetry = useCallback(() => {
    handleDelete();
  }, [handleDelete]);

  return (
    <div className="flex items-start gap-4 px-4 md:px-6 py-5 md:py-6 border-b border-subtle last:border-b-0 transition-colors hover:bg-surface-alt">
      {/* Completion control - keyboard accessible button */}
      <Button
        onClick={handleToggleComplete}
        isLoading={updateTodo.loading}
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
          {updateTodo.loading && <span className="ml-2">updating...</span>}
        </p>

        {/* Error message with retry option */}
        {error && (
          <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
            <span>{error}</span>
            <Button
              onClick={handleRetry}
              variant="secondary"
              disabled={updateTodo.loading}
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
              disabled={deleteTodo.loading}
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
        isLoading={deleteTodo.loading}
        disabled={deleteTodo.loading}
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
