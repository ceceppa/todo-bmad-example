'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface TaskCaptureInputProps {
  onTaskCreated?: () => void;
}

/**
 * TaskCaptureInput - Client component for creating new todos
 * Provides calm, focused input interface for task capture
 * Handles validation, loading states, and smooth user feedback
 */
export function TaskCaptureInput({ onTaskCreated }: TaskCaptureInputProps) {
  const [title, setTitle] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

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

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim() }),
      });

      if (!response.ok) {
        const data = await response.json();
        const message = data.error?.message || 'Failed to create task';
        setError(message);
        return;
      }

      // Success: clear input and notify parent
      setTitle('');
      setError(null);
      inputRef.current?.focus();
      onTaskCreated?.();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Network error occurred';
      setError(`Error: ${message}`);
    } finally {
      setIsLoading(false);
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
            disabled={isLoading}
            maxLength={200}
            errorMessage={error}
            className="min-w-0"
          />
          <div className="md:pt-7">
            <Button
              type="submit"
              isLoading={isLoading}
              disabled={!title.trim()}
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
