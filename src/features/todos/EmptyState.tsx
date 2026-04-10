/**
 * EmptyState component - Displayed when no todos exist
 * Provides a calm, inviting message to guide users toward task creation
 */
export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="text-center max-w-sm">
        <h2 className="text-xl font-medium text-slate-700 mb-3">
          Your task list is empty
        </h2>
        <p className="text-slate-500 text-sm leading-relaxed">
          Start by adding your first task to get things organized.
        </p>
      </div>
    </div>
  );
}
