import { Todo } from '@prisma/client';

interface TodoItemProps {
  todo: Todo;
}

/**
 * TodoItem component - Displays a single todo item
 * Shows title, completion state, and creation time
 */
export function TodoItem({ todo }: TodoItemProps) {
  const formattedDate = new Date(todo.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="flex items-start gap-3 px-4 py-3 border-b border-slate-200 last:border-b-0">
      {/* Status indicator */}
      <div className="flex-shrink-0 mt-0.5">
        {todo.completed ? (
          <div className="w-5 h-5 bg-sage-100 rounded-full border border-sage-300 flex items-center justify-center">
            <span className="text-sage-700 text-sm">✓</span>
          </div>
        ) : (
          <div className="w-5 h-5 bg-white rounded-full border-2 border-slate-300"></div>
        )}
      </div>

      {/* Todo content */}
      <div className="flex-1 min-w-0">
        <p
          className={`text-sm ${
            todo.completed
              ? 'text-slate-400 line-through'
              : 'text-slate-900'
          }`}
        >
          {todo.title}
        </p>
        <p className="text-xs text-slate-500 mt-1">{formattedDate}</p>
      </div>
    </div>
  );
}
