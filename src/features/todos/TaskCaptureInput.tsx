'use client';

import { useState, useRef } from 'react';
import { Todo } from '@prisma/client';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useMutation } from '@/hooks/useMutation';
import { ApiResponse } from '@/lib/apiResponse';

/**
 * TaskCaptureInput - Client component for creating new todos
 * Provides calm, focused input interface for task capture
 * Handles validation, loading states, and smooth user feedback
 */
export function TaskCaptureInput() {
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const createTodo = useMutation<ApiResponse<Todo>, { title: string }>({
    path: 'api/todos',
    method: 'POST',
    revalidatePaths: ['api/todos'],
  });

  /**
   * Client-side validation for title
   */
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

  /**
   * Handle form submission
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Client-side validation
    const validationError = validateTitle(title);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);

    try {
      const result = await createTodo.execute({ title: title.trim() });

      if (!result || 'error' in result) {
        const message = result?.error?.message ?? 'Failed to create task';
        setError(message);
        return;
      }

      // Success: clear input and restore focus for rapid entry
      setTitle('');
      setError(null);
      inputRef.current?.focus();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Network error occurred';
      setError(`Error: ${message}`);
    }
  };

  /**
   * Handle input change
   */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
    // Clear error when user starts typing again
    if (error) {
      setError(null);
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

        <div className="px-1 text-xs text-calm-text-secondary">
          {title.length}/200
        </div>
      </form>
    </div>
  );
}
