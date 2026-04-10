'use client';

import { useState, useRef } from 'react';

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

  /**
   * Handle Enter key submission
   */
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !isLoading) {
      handleSubmit(e as unknown as React.FormEvent);
    }
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <div className="flex gap-3">
          <input
            ref={inputRef}
            type="text"
            value={title}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="Add a new task..."
            disabled={isLoading}
            className="flex-1 px-4 py-3 rounded-lg bg-canvas-bg border border-subtle text-calm-text placeholder-calm-text-secondary focus:outline-none focus:ring-2 focus:ring-accent-primary disabled:opacity-60 transition-opacity"
            maxLength={200}
          />
          <button
            type="submit"
            disabled={isLoading || !title.trim()}
            className="px-6 py-3 rounded-lg bg-accent-primary text-white hover:bg-accent-primary-hover disabled:opacity-60 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {isLoading ? 'Adding...' : 'Add'}
          </button>
        </div>

        {error && (
          <div className="px-4 py-2 rounded-lg bg-error-bg text-error-text text-sm">
            {error}
          </div>
        )}

        <div className="px-4 text-xs text-calm-text-secondary">
          {title.length}/200
        </div>
      </form>
    </div>
  );
}
