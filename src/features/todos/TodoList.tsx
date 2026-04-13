'use client';

import { Todo } from '@prisma/client';
import { useState, useEffect } from 'react';
import { TodoListClient } from './TodoListClient';
import { EmptyState } from './EmptyState';
import { TodoListErrorState } from './TodoListErrorState';
import { ApiResponse } from '@/lib/apiResponse';

interface TodoListProps {
  onRefreshNeeded?: (refresh: () => Promise<void>) => void;
}

/**
 * TodoList client component - Fetches todo and renders the list
 * Implements Quiet Canvas design with calm spacing and hierarchy
 * Handles success, empty, and error states
 */
export function TodoList({ onRefreshNeeded }: TodoListProps) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTodos = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/todos`,
        {
          cache: 'no-store',
        }
      );

      if (!response.ok) {
        setErrorMessage('Failed to fetch your tasks. Please try again.');
        setTodos([]);
      } else {
        const result: ApiResponse<Todo[]> = await response.json();

        if (result.error) {
          setErrorMessage(result.error.message || 'An error occurred.');
          setTodos([]);
        } else {
          setTodos(result.data || []);
          setErrorMessage(null);
        }
      }
    } catch (error) {
      console.error('Error in TodoList component:', error);
      setErrorMessage(
        'An unexpected error occurred. Please refresh the page.'
      );
      setTodos([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
    onRefreshNeeded?.(fetchTodos);
  }, [onRefreshNeeded]);

  if (errorMessage) {
    return <TodoListErrorState message={errorMessage} />;
  }

  if (isLoading) {
    return (
      <div className="text-center py-12 text-calm-text-tertiary">
        Loading tasks...
      </div>
    );
  }

  if (todos.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="bg-surface rounded-lg border border-subtle shadow-sm overflow-hidden">
      <TodoListClient todos={todos} onRefreshNeeded={onRefreshNeeded} />
    </div>
  );
}
