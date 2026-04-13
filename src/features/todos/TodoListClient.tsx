'use client';

import { Todo } from '@prisma/client';
import { TodoItem } from './TodoItem';

interface TodoListClientProps {
  todos: Todo[];
  onMutationSuccess?: () => Promise<void>;
}

/**
 * TodoListClient - Client component for interactive todo list
 * Manages state updates for completion toggle, deletion, loading, and errors
 * Orchestrates optimistic updates and server synchronization
 */
export function TodoListClient({ todos, onMutationSuccess }: TodoListClientProps) {
  return <>{todos.map((todo) => (
    <TodoItem
      key={todo.id}
      todo={todo}
      onMutationSuccess={onMutationSuccess}
    />
  ))}</>;
}