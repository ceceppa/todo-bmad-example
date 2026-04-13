'use client';

import { Suspense, useRef } from 'react';
import { TodoList } from '@/features/todos/TodoList';
import { TaskCaptureInput } from '@/features/todos/TaskCaptureInput';

export default function Home() {
  const refreshCallbackRef = useRef<(() => Promise<void>) | null>(null);

  const handleTaskCreated = async () => {
    // Call the refresh function registered by TodoListClient
    if (refreshCallbackRef.current) {
      await refreshCallbackRef.current();
    }
  };

  return (
    <main className="flex-1 py-8 px-4 sm:py-12 md:py-16">
      <div className="w-full max-w-2xl mx-auto">
        {/* Page header - Quiet Canvas hierarchy */}
        <div className="mb-8 md:mb-12">
          <h1 className="text-3xl md:text-4xl font-semibold text-calm-text mb-2">
            Tasks
          </h1>
          <p className="text-base md:text-lg text-calm-text-secondary leading-relaxed">
            Manage your daily tasks and stay organized.
          </p>
        </div>

        {/* Task capture input - calm form for creating new todos */}
        <div className="mb-8 md:mb-12">
          <TaskCaptureInput onTaskCreated={handleTaskCreated} />
        </div>

        {/* Suspense boundary for server component data fetching */}
        <Suspense
          fallback={
            <div className="text-center py-12 text-calm-text-tertiary">
              Loading tasks...
            </div>
          }
        >
          <TodoList onRefreshNeeded={(refresh) => {
            refreshCallbackRef.current = refresh;
          }} />
        </Suspense>
      </div>
    </main>
  );
}
