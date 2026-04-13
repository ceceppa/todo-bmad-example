'use client';

import { useState } from 'react';
import { Todo } from '@prisma/client';
import { useFetch } from '@/hooks/useFetch';
import { ApiResponse } from '@/lib/apiResponse';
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

  // Setup fetch hook for updating todo completion state
  const updateTodo = useFetch<ApiResponse<Todo>>({
    defaultMethod: 'PUT',
    predefinedHeaders: {
      'Content-Type': 'application/json',
    },
  });

  const handleToggleComplete = async (id: number, completed: boolean) => {
    const updatedTodo = await updateTodo.refetch({
      path: `/todos/${id}`,
      body: { completed },
    });

    if (!updatedTodo || !updatedTodo.data) {
      throw new Error('Failed to update todo');
    }

    setTodos((prevTodos) =>
      prevTodos.map((todo) =>
        todo.id === id ? updatedTodo.data! : todo
      )
    );
  };

  return <>{todos.map((todo) => (
    <TodoItem
      key={todo.id}
      todo={todo}
      onToggleComplete={handleToggleComplete}
    />
  ))}</>
}
