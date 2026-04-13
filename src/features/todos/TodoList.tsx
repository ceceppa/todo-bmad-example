'use server';

import { Todo } from '@prisma/client';
import { TodoItem } from './TodoItem';
import { EmptyState } from './EmptyState';
import { TodoListErrorState } from './TodoListErrorState';

/**
 * TodoList server component - Fetches todos and renders the list
 * Implements Quiet Canvas design with calm spacing and hierarchy
 * Handles success, empty, and error states
 */
export async function TodoList() {
  let todos: Todo[] = [];
  let errorMessage: string | null = null;

  try {
    // Fetch todos from the API route
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api/todos`,
      {
        cache: 'no-store', // Always fetch fresh data
      }
    );

    if (!response.ok) {
      errorMessage = 'Failed to fetch your tasks. Please try again.';
    } else {
      const result = await response.json();

      // Check for error response envelope
      if (result.error) {
        errorMessage = result.error.message || 'An error occurred.';
      } else {
        todos = result.data || [];
      }
    }
  } catch (error) {
    console.error('Error in TodoList component:', error);
    errorMessage = 'An unexpected error occurred. Please refresh the page.';
  }

  if (errorMessage) {
    return <TodoListErrorState message={errorMessage} />;
  }

  if (todos.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="bg-surface rounded-lg border border-subtle shadow-sm overflow-hidden">
      {todos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} />
      ))}
    </div>
  );
}
