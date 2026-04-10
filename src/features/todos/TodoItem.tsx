import { Todo } from '@prisma/client';

interface TodoItemProps {
  todo: Todo;
}

/**
 * TodoItem component - Displays a single todo item with Quiet Canvas styling
 * Shows title, completion state, and creation time
 */
export function TodoItem({ todo }: TodoItemProps) {
  const formattedDate = new Date(todo.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="flex items-start gap-4 px-4 md:px-6 py-5 md:py-6 border-b border-subtle last:border-b-0 transition-colors hover:bg-surface-alt">
      {/* Completion indicator - visual treatment beyond color */}
      <div className="flex-shrink-0 mt-1">
        {todo.completed ? (
          <div className="w-6 h-6 bg-complete-bg rounded-full border-2 border-complete-text flex items-center justify-center flex-shrink-0">
            <span className="text-complete-text text-sm font-semibold">✓</span>
          </div>
        ) : (
          <div className="w-6 h-6 bg-white rounded-full border-2 border-accent-primary flex-shrink-0"></div>
        )}
      </div>

      {/* Todo content - generous spacing and hierarchy */}
      <div className="flex-1 min-w-0 py-1">
        <p
          className={`text-base md:text-lg leading-relaxed transition-all ${
            todo.completed
              ? 'text-calm-text-tertiary line-through'
              : 'text-calm-text'
          }`}
        >
          {todo.title}
        </p>
        <p className="text-sm text-calm-text-tertiary mt-1.5 md:mt-2">
          {formattedDate}
        </p>
      </div>
    </div>
  );
}
