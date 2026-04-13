'use client';

import { useState, useCallback, useEffect } from 'react';
import { Todo } from '@prisma/client';
import { useFetch } from '@/hooks/useFetch';
import { ApiResponse } from '@/lib/apiResponse';
import { TodoItem } from './TodoItem';

interface TodoListClientProps {
  todos: Todo[];
  onRefreshNeeded?: (refresh: () => Promise<void>) => void;
}

/**
 * TodoListClient - Client component for interactive todo list
 * Manages state updates for completion toggle, deletion, loading, and errors
 * Orchestrates optimistic updates and server synchronization
 */
export function TodoListClient({ todos: initialTodos, onRefreshNeeded }: TodoListClientProps) {
  const [todos, setTodos] = useState<Todo[]>(initialTodos);

  // Setup fetch hook for fetching all todos
  const fetchTodos = useFetch<ApiResponse<Todo[]>>({
    method: 'GET',
  });

  // Setup fetch hook for updating todo completion state
  const updateTodo = useFetch<ApiResponse<Todo>>({
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Setup fetch hook for deleting todos
  const deleteTodo = useFetch<ApiResponse<{ success: boolean; id: number }>>({
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Callback to refresh todos from server
  const refreshTodos = useCallback(async () => {
    const result = await fetchTodos.refetch({
      path: 'todos',
    });

    if (result && result.data) {
      setTodos(result.data);
    }
  }, [fetchTodos]);

  // Register refresh callback with parent
  useEffect(() => {
    onRefreshNeeded?.(refreshTodos);
  }, [onRefreshNeeded, refreshTodos]);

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

  const handleDelete = async (id: number) => {
    const result = await deleteTodo.refetch({
      path: `/todos/${id}`,
    });

    if (!result || !result.data) {
      throw new Error('Failed to delete todo');
    }

    // Remove the deleted todo from the list
    setTodos((prevTodos) => prevTodos.filter((todo) => todo.id !== id));
  };

  return <>{todos.map((todo) => (
    <TodoItem
      key={todo.id}
      todo={todo}
      onToggleComplete={handleToggleComplete}
      onDelete={handleDelete}
    />
  ))}</>
}