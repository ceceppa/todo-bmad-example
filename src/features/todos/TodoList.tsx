'use server';

import { Todo } from '@prisma/client';
import { TodoItem } from './TodoItem';
import { EmptyState } from './EmptyState';

/**
 * Error state component - Displayed when fetch fails
 * Calm, clear communication of the problem
 */
function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 rounded-lg bg-error-bg border border-error-text/10">
      <div className="text-center max-w-sm">
        <div className="text-error-text text-3xl mb-3">⚠</div>
        <h2 className="text-lg font-semibold text-calm-text mb-2">
          Could not load tasks
        </h2>
        <p className="text-calm-text-secondary text-base">{message}</p>
      </div>
    </div>
  );
}

/**
 * TodoList server component - Fetches todos and renders the list
 * Implements Quiet Canvas design with calm spacing and hierarchy
 * Handles success, empty, and error states
 */
export async function TodoList() {
  try {
    // Fetch todos from the API route
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/todos`,
      {
        cache: 'no-store', // Always fetch fresh data
      }
    );

    if (!response.ok) {
      return <ErrorState message="Failed to fetch your tasks. Please try again." />;
    }

    const result = await response.json();

    // Check for error response envelope
    if (result.error) {
      return <ErrorState message={result.error.message || 'An error occurred.'} />;
    }

    const todos: Todo[] = result.data || [];

    // Render empty state if no todos
    if (todos.length === 0) {
      return <EmptyState />;
    }

    // Render todo list with Quiet Canvas styling
    return (
      <div className="bg-surface rounded-lg border border-subtle shadow-sm overflow-hidden">
        {todos.map((todo) => (
          <TodoItem key={todo.id} todo={todo} />
        ))}
      </div>
    );
  } catch (error) {
    console.error('Error in TodoList component:', error);
    return <ErrorState message="An unexpected error occurred. Please refresh the page." />;
  }
}
