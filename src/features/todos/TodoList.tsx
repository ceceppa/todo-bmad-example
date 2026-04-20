'use client';

import { Todo } from '@prisma/client';
import { TodoListClient } from './TodoListClient';
import { EmptyState } from './EmptyState';
import { TodoListErrorState } from './TodoListErrorState';
import { ApiResponse } from '@/lib/apiResponse';
import { useFetch } from '@/hooks/useFetch';

/**
 * TodoList client component - Fetches todo and renders the list
 * Implements Quiet Canvas design with calm spacing and hierarchy
 * Handles success, empty, and error states
 */
export function TodoList() {
  const { data, loading, error } = useFetch<ApiResponse<Todo[]>>({
    path: 'api/todos',
  });

  const todos: Todo[] = data && 'data' in data ? (data.data ?? []) : [];
  const envelopeError = data && 'error' in data ? data.error?.message ?? null : null;
  const errorMessage = envelopeError ?? error?.message ?? null;

  if (errorMessage) {
    return <TodoListErrorState message={errorMessage} />;
  }

  if (loading && !data) {
    return (
      <div className="py-12 text-center text-calm-text-secondary" role="status" aria-live="polite">
        Loading tasks...
      </div>
    );
  }

  if (todos.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="bg-surface rounded-lg border border-subtle shadow-sm overflow-hidden">
      <TodoListClient todos={todos} />
    </div>
  );
}
