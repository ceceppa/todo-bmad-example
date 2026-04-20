'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { useSWRConfig } from 'swr';
import { Todo } from '@prisma/client';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useMutation } from '@/hooks/useMutation';
import { buildApiUrl } from '@/lib/apiClient';
import { ApiResponse } from '@/lib/apiResponse';

/**
 * TaskCaptureInput - Client component for creating new todos
 * Provides calm, focused input interface for task capture
 * Handles validation, loading states, and smooth user feedback
 */
export function TaskCaptureInput() {
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { mutate } = useSWRConfig();
  const todosCacheKey = useMemo(() => buildApiUrl('api/todos'), []);

  const createTodo = useMutation<ApiResponse<Todo>, { title: string }>({
    path: 'api/todos',
    method: 'POST',
    revalidatePaths: ['api/todos'],
  });

  /**
   * Handle form submission
   */
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();

    // Client-side validation
    const validateTitle = (value: string): string | null => {
      const trimmed = value.trim();

      if (!trimmed) {
        return 'Task title cannot be empty';
      }

      if (trimmed.length > 200) {
        return 'Task title must be 200 characters or less';
      }

      return null;
    };

    const validationError = validateTitle(title);
    if (validationError) {
      setError(validationError);
      setStatusMessage(null);
      return;
    }

    setError(null);

    try {
      const trimmedTitle = title.trim();
      setStatusMessage('Adding task...');

      // Create an optimistic placeholder for the todo
      const optimisticTodo: Todo = {
        id: -1, // Temporary ID
        title: trimmedTitle,
        completed: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await mutate(
        todosCacheKey,
        async (currentResponse?: ApiResponse<Todo[]> | undefined) => {
          const result = await createTodo.execute({ title: trimmedTitle });

          if (!result || 'error' in result) {
            throw new Error(result?.error?.message ?? 'Failed to create task');
          }

          // Replace optimistic ID with server ID
          const todos = Array.isArray(currentResponse?.data)
            ? currentResponse.data
            : [];
          return {
            success: true,
            data: [
              ...todos.filter((todo) => todo.id !== -1),
              result.data,
            ],
          } satisfies ApiResponse<Todo[]>;
        },
        {
          optimisticData: (currentResponse?: ApiResponse<Todo[]> | undefined) => {
            const todos = Array.isArray(currentResponse?.data)
              ? currentResponse.data
              : [];

            return {
              success: true,
              data: [...todos, optimisticTodo],
            } satisfies ApiResponse<Todo[]>;
          },
          rollbackOnError: true,
          revalidate: false,
        }
      );

      // Success: clear input and restore focus for rapid entry
      setTitle('');
      setError(null);
      setStatusMessage(`Added task: ${trimmedTitle}.`);
      inputRef.current?.focus();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Network error occurred';
      setError(message);
      setStatusMessage(null);
    }
  }, [createTodo, mutate, title, todosCacheKey]);

  /**
   * Handle input change
   */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
    // Clear error when user starts typing again
    if (error) {
      setError(null);
    }

    if (statusMessage) {
      setStatusMessage(null);
    }
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
          <Input
            ref={inputRef}
            id="task-input"
            type="text"
            label="Task"
            value={title}
            onChange={handleChange}
            placeholder="Add a new task..."
            disabled={createTodo.loading}
            maxLength={200}
            errorMessage={error}
            helperText={`Characters: ${title.length}/200`}
            className="min-w-0"
          />
          <div className="md:pt-7">
            <Button
              type="submit"
              isLoading={createTodo.loading}
              disabled={!title.trim() || createTodo.loading}
              loadingLabel="Adding..."
              className="w-full md:w-auto"
            >
              Add
            </Button>
          </div>
        </div>

        <div
          id="task-capture-status"
          className="min-h-6 px-1 text-sm text-calm-text-secondary"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {createTodo.loading ? 'Adding task...' : statusMessage}
        </div>
      </form>
    </div>
  );
}
