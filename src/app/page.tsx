import { Suspense } from 'react';
import { TodoList } from '@/features/todos/TodoList';

export default function Home() {
  return (
    <main className="min-h-screen bg-stone-50 flex items-center justify-center py-8 px-4">
      <div className="w-full max-w-2xl">
        <div className="mb-8">
          <h1 className="text-3xl font-medium text-slate-900 mb-2">Tasks</h1>
          <p className="text-slate-600 text-sm">
            Manage your daily tasks and stay organized.
          </p>
        </div>

        {/* Suspense boundary for server component data fetching */}
        <Suspense fallback={<div className="text-center py-8 text-slate-500">Loading tasks...</div>}>
          <TodoList />
        </Suspense>
      </div>
    </main>
  );
}
