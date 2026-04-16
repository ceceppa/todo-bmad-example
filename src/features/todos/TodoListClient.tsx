'use client';

import { useState } from 'react';
import { Todo } from '@prisma/client';
import { TodoItem } from './TodoItem';

interface TodoListClientProps {
  todos: Todo[];
}

/**
 * TodoListClient - Client component for interactive todo list
 * Manages state updates for completion toggle, deletion, loading, and errors
 * Orchestrates optimistic updates and server synchronization
 */
export function TodoListClient({ todos }: TodoListClientProps) {
  const [announcement, setAnnouncement] = useState('');

  return (
    <div>
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
      <ul aria-label="Task list" className="divide-y divide-subtle">
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onAnnounce={setAnnouncement}
          />
        ))}
      </ul>
    </div>
  );
}