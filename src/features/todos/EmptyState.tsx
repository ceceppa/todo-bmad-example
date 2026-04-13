"use client";

import { Button } from '@/components/ui/Button';

/**
 * EmptyState component - Displayed when no todos exist
 * Provides an inviting, calm message to guide users naturally toward task creation
 */
export function EmptyState() {
  const handleFocusTaskInput = () => {
    const taskInput = document.getElementById('task-input');
    taskInput?.focus();
    taskInput?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="flex flex-col items-center justify-center py-16 md:py-24 px-4">
      <div className="text-center max-w-sm">
        <div className="mb-4 md:mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 bg-surface-alt rounded-full">
            <svg
              className="w-8 h-8 md:w-10 md:h-10 text-calm-text-tertiary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
          </div>
        </div>

        <h2 className="text-xl md:text-2xl font-semibold text-calm-text mb-2 md:mb-3">
          Your task list is empty
        </h2>
        <p className="text-calm-text-secondary text-base md:text-lg leading-relaxed">
          Add your first task to get started. Your tasks will appear here and persist across sessions.
        </p>
        <div className="mt-6 flex justify-center">
          <Button type="button" variant="secondary" onClick={handleFocusTaskInput}>
            Add your first task
          </Button>
        </div>
      </div>
    </div>
  );
}
