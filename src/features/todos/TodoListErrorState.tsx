'use client';

import { Button } from '@/components/ui/Button';

interface TodoListErrorStateProps {
  message: string;
}

export function TodoListErrorState({ message }: TodoListErrorStateProps) {
  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-error-text/10 bg-error-bg px-4 py-12" role="alert">
      <div className="max-w-sm text-center">
        <div className="mb-3 text-3xl text-error-text">⚠</div>
        <h2 className="mb-2 text-lg font-semibold text-calm-text">
          Could not load tasks
        </h2>
        <p className="text-base text-calm-text-secondary">{message}</p>
        <div className="mt-5 flex justify-center">
          <Button
            type="button"
            variant="secondary"
            onClick={handleRetry}
            aria-label="Retry loading tasks"
          >
            Retry
          </Button>
        </div>
      </div>
    </div>
  );
}