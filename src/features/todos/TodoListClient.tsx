'use client';

import { useState, useCallback } from 'react';
import { Todo } from '@prisma/client';
import { TodoItem } from './TodoItem';

interface TodoListClientProps {
  todos: Todo[];
}

/**
 * TodoListClient - Client component for interactive todo list
 * Manages state updates for completion toggle, loading, and errors
 * Orchestrates optimistic updates and server synchronization
 */
export function TodoListClient({ todos: initialTodos }: TodoListClientProps) {
  const [todos, setTodos] = useState<Todo[]>(initialTodos);

  const handleToggleComplete = useCallback(
    async (id: number, completed: boolean) => {
      const baseUrl =
        process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

      try {
        const response = await fetch(`${baseUrl}/api/todos/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ completed }),
        });

        if (!response.ok) {
          const errorData: { error?: { message?: string } } = await response.json();
          throw new Error(
            errorData.error?.message || 'Failed to update task'
          );
        }

        const result = await response.json();

        // Update local todos list with server response
        setTodos((prevTodos) =>
          prevTodos.map((todo) =>
            todo.id === id ? result.data : todo
          )
        );
      } catch (error) {
        throw error; // Re-throw so TodoItem can handle it
      }
    },
    []
  );

  return (
    <>
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggleComplete={handleToggleComplete}
        />
      ))}
    </>
  );
}
