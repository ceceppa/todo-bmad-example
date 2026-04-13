# Story 2.1: Complete Tasks with Clear Persisted State

Status: done

## Story

As an end user,
I want to mark a task complete and see that change reflected immediately and reliably,
So that I feel visible progress and trust that the system recorded it.

## Acceptance Criteria

1. Given an active todo is visible in the task list, when the user activates the completion control, then the system updates the todo completion state through the agreed API and persistence boundary.
2. Given a task is successfully marked complete, when the update response returns, then the task's visual presentation changes clearly to the completed state in a way that communicates progress without relying on color alone.
3. Given the completion action is in progress, when the user triggers the update, then the interface shows calm local feedback and prevents conflicting repeated submission until the action resolves.
4. Given the completion update fails, when the backend cannot apply the state change, then the interface preserves the prior visible state, explains the failure in plain language, and keeps the user oriented.
5. Given keyboard accessibility is required for core actions, when the completion control receives focus and is activated through keyboard interaction, then the interaction remains fully operable, visible, and understandable without requiring pointer input.
6. Given the application must keep visible state aligned with stored state, when completion succeeds or fails, then the rendered task state accurately reflects the actual persisted result.

## Tasks / Subtasks

- [x] Implement the PUT /api/todos/[id] endpoint for updating todo completion state. (AC: 1, 6)
  - [x] Create the route handler at `src/app/api/todos/[id]/route.ts` with PUT support.
  - [x] Add Zod validation for the completion state update payload (e.g., `{ completed: boolean }`).
  - [x] Update the todoRepository to include an `updateTodo` method that persists the completion state change.
  - [x] Ensure the response follows the standardized envelope: `{ data: updatedTodo }` on success, `{ error: { code, message } }` on failure.
  - [x] Handle validation errors (400), not-found errors (404), and server errors (500) appropriately.
  
- [x] Create a TodoItem component with visual and interactive support for completion. (AC: 2, 5)
  - [x] Accept props: `todo`, `onToggleComplete`, `isDisabled` (for loading state).
  - [x] Render a semantic (non-color-only) completion indicator using text treatment, styling, and/or icon.
  - [x] Render a completion control (button or checkbox) with clear focus visibility and keyboard operability.
  - [x] Apply the completed state styling without relying on color alone (use strikethrough, opacity, text decoration, icon, or layout change).
  - [x] Support keyboard activation (Enter, Space) on the completion control.

- [x] Add optimistic update and loading state handling in TodoList component. (AC: 3, 4, 6)
  - [x] When user triggers completion, immediately update local state (optimistic).
  - [x] Show calm loading feedback (e.g., spinner, button disabled state) while the request is in flight.
  - [x] Prevent duplicate submissions by disabling the control or tracking in-flight requests.
  - [x] On success, confirm the optimistic state with the server response; update any server-provided metadata.
  - [x] On failure, revert the optimistic state to the prior value, show an error message, and provide a retry path.
  - [x] Preserve the task in the visible list during both success and failure so the user stays oriented.

- [x] Build error messaging and recovery UI for completion action failures. (AC: 4)
  - [x] Add inline error state to the TodoItem or Task List Container.
  - [x] Display plain-language error message (e.g., "Failed to complete task. Try again?").
  - [x] Implement a nearby retry button or action that re-attempts the failed update.
  - [x] Use calm visual treatment (no alarms, consistent with the Quiet Canvas design).

- [x] Write unit tests for the API route, validation, and repository behavior. (AC: 6)
  - [x] Test PUT endpoint: successful completion, validation errors, not-found, server errors.
  - [x] Test repository `updateTodo`: verify persistence of completion state change.
  - [x] Test response envelope: confirm standard success/error format for all outcomes.

- [x] Write component and integration tests for TodoItem and completion interaction. (AC: 2, 3, 4, 5)
  - [x] Test TodoItem rendering with active and completed states.
  - [x] Test keyboard interaction (Enter, Space) on the completion control.
  - [x] Test optimistic update and revert behavior in TodoList.
  - [x] Test loading state, error state, and retry flow.
  - [x] Test accessibility: focus visibility, keyboard operability, semantic structure.

- [x] Verify accessibility compliance and keyboard operability. (AC: 5)
  - [x] Ensure completion button or checkbox has sufficient contrast.
  - [x] Verify focus order and visible focus indicator.
  - [x] Test keyboard navigation and activation of the completion control.
  - [x] Confirm completed state is communicated beyond color alone.

## Dev Notes

### Overview
This story implements the first **state-mutation** flow for the todo application: the ability to mark a task as complete. Unlike Story 1.2-1.4 which were read-heavy or create-focused, this story introduces optimistic updates, failure recovery, and the complexity of keeping UI state synchronized with backend state.

### Key Technical Context
- **API Pattern**: PUT `/api/todos/[id]` with request validation (Zod), response envelope, error handling.
- **Backend**: `todoRepository.updateTodo(id, updates)` method persists the state change to SQLite via Prisma.
- **Frontend State**: Optimistic local update immediately reflects change; if request fails, revert to prior state and show error.
- **Loading Feedback**: Subtle, local, non-alarming (consistent with Quiet Canvas calm aesthetic).
- **Error Recovery**: Inline error message + nearby retry action; user never loses orientation.
- **Accessibility**: Completion control must be keyboard-operable (Enter, Space), have visible focus, and communicate state without color alone.

### Design Patterns from Previous Stories
Story 1.4 (Task Capture) established:
- Component state management with loading/error tracking
- Optimistic local updates followed by server confirmation
- Inline error messaging with retry patterns
- Zod validation at API boundaries
- Repository pattern for data access

**Reuse the same patterns here**:
- Same loading/error state shape in TodoList
- Same inline feedback styling (calm, nearby, plain language)
- Same retry mechanism
- Extend todoRepository with matching method names and signatures

### Component Interaction Flow

1. **User clicks completion control** → TodoList marks as in-flight, calls handler
2. **Optimistic state** → TodoItem shows completed styling immediately
3. **API call** → PUT `/api/todos/[id]` with `{ completed: true/false }`
4. **Success response** → Confirm optimistic state; update any server-provided data (e.g., updatedAt)
5. **Error response** → Revert optimistic state, show inline error, enable retry button
6. **Retry** → Same flow from step 2

### Architecture Compliance

- **Route Handler**: `src/app/api/todos/[id]/route.ts` follows Next.js App Router conventions.
- **Validation**: Zod schema for request payload at endpoint.
- **Repository**: `todoRepository.updateTodo(id, updates)` encapsulates Prisma logic; route handler does not call Prisma directly.
- **Response Envelope**: Standardized `{ data: {...} }` or `{ error: {...} }` from `apiResponse` utility.
- **Error Handling**: 400 (validation), 404 (not found), 500 (server error) mapped appropriately.
- **Component Structure**: TodoItem lives in `src/features/todos/`; likely refactor existing TodoListItem or create new TodoItem component.
- **Testing**: Unit tests for route + repo in `tests/integration/`; component tests in `tests/unit/` or co-located.

### Technical Requirements

- **Next.js Route Handler (PUT)**: Handle `[id]` dynamic route parameter; parse request body; call repository; return standardized response.
- **Zod Validation**: Schema for `{ completed: boolean }` (or compatible shape).
- **Repository Method**: `updateTodo(id: string, updates: Partial<TodoUpdatePayload>)` returns updated todo or throws/returns error.
- **Prisma Query**: `prisma.todo.update({ where: { id }, data: updates })`.
- **Component Props**: TodoItem accepts `todo`, `onToggleComplete(id, newState)`, `isDisabled`.
- **Keyboard Support**: Completion control uses `<button>` or `<input type="checkbox">` with semantic keyboard handling.
- **Completed State Indicator**: Use `text-decoration: line-through`, opacity change, icon, or layout shift—not color alone.
- **Loading State**: Button or control visually disabled; optional spinner; no jarring changes.
- **Error Display**: Inline, calm, near the affected task; plain English.
- **Retry Mechanism**: Visible button or clickable error message that retriggers the same action.

### File Structure
- `src/app/api/todos/[id]/route.ts` — PUT handler
- `src/lib/todoRepository.ts` — Add `updateTodo` method
- `src/features/todos/TodoItem.tsx` — Refactored or new component with completion control
- `src/features/todos/TodoList.tsx` — Orchestrates optimistic update and error recovery
- `tests/integration/updateTodoEndpoint.test.ts` — API route tests
- `tests/unit/todoRepository.test.ts` — Extend with `updateTodo` tests
- `tests/unit/TodoItem.test.ts` — Component rendering and interaction tests

### Previous Story Intelligence
**From Story 1.1–1.4:**
- Next.js structure, Prisma/SQLite setup, Zod usage establish the foundation.
- Story 1.4 (Task Capture) demonstrated optimistic updates, loading/error feedback, and retry patterns—apply same approach here.
- `apiResponse` utility and repository pattern are already established.
- Tests use Vitest + React Testing Library; follow existing patterns.

### Git Intelligence (Recent Pattern Observations)
- Previous stories added route handlers in `src/app/api/todos/`
- Repository pattern (`todoRepository.ts`) centralizes Prisma access
- Components in `src/features/todos/` handle UI state and user interaction
- Tests co-located with source or in `tests/` folder with matching names
- Error handling follows `apiResponse` utility for consistency

### Latest Tech Information
- **Next.js 16.2.3**: Dynamic routes with `[id]` syntax for route parameters; PUT method handled in `route.ts`.
- **Prisma 7.7.0**: `prisma.todo.update()` is the standard method for state changes; returns the updated record.
- **Zod 4.3.6**: Schema validation for request bodies; integrates cleanly with Next.js route handlers.
- **React (via Next.js App Router)**: Use hooks like `useState`, `useCallback` for local state and event handling; maintain referential stability for event handlers to avoid unnecessary re-renders.
- **React Testing Library**: Test user-visible behavior (UI state, keyboard interaction, accessibility); avoid testing implementation details.

### Glossary / Terminology
- **Optimistic Update**: Immediately update UI to reflect user action before server confirmation; revert if server rejects.
- **In-Flight**: Request sent to server but response not yet received.
- **Completion Control**: The button, checkbox, or clickable element that toggles a task's completion state.
- **Loading Feedback**: Visual or interactive indication that an action is in progress (spinner, disabled button, etc.).
- **State Alignment**: UI state and persisted state match; no confusion about whether a change succeeded.
- **Retry Path**: Mechanism to re-attempt a failed action without reloading the page.

### Notes on Scope and Boundaries
- This story implements completion (boolean toggle) only, not editing the task description or other fields.
- Deletion is covered in Story 2.2; do not add delete behavior here.
- Error recovery (loading, retry, error display) is part of this story's scope for the completion action.
- Accessibility for the completion control is in scope; broader accessibility review happens in Story 2.4.
- Do not add multi-user conflict resolution, undo/redo, or audit logging in this story.

### Testing Strategy
1. **API Route Tests**: Mock Prisma, test happy path (success), validation failure, not found, server error.
2. **Repository Tests**: Test `updateTodo` method with Prisma mocking; verify correct query and data transformation.
3. **Component Tests**: Test TodoItem render (active/completed states), keyboard interaction, accessibility attributes.
4. **Integration Tests**: Test TodoList + TodoItem interaction; optimistic update, error, retry flow
; verify user sees expected states and can recover from failure.
5. **Acceptance Criteria Validation**: Ensure all 6 ACs are verified by at least one test (unit, component, or integration).

### Risks & Mitigation
1. **State Mismatch**: If request succeeds but response error is misinterpreted, UI could show wrong state.
   - **Mitigation**: Always revert optimistic state on error; do not partially update based on guesses.
2. **Duplicate Submissions**: User rapidly clicks completion button, sending multiple requests.
   - **Mitigation**: Track in-flight state; disable control while request is pending.
3. **Silent Failures**: Error response not displayed or user does not see retry option.
   - **Mitigation**: Inline, visible error message + nearby retry button; no error dismissal timeout.
4. **Keyboard Accessibility**: Completion control not keyboard-operable.
   - **Mitigation**: Use semantic `<button>` or `<input type="checkbox">` with visible focus; test with keyboard.

## Acceptance Criteria Mapping

| AC # | Description | Covered By |
|------|-------------|-----------|
| 1 | API updates todo completion state | API Route + Repository |
| 2 | Visual completion state change (non-color) | TodoItem Component |
| 3 | Loading feedback + prevent duplicates | TodoList + TodoItem |
| 4 | Error recovery with retry | TodoList error handler + UI |
| 5 | Keyboard accessibility | TodoItem + Testing |
| 6 | UI state follows persisted state | Optimistic update + error revert |

## Dev Agent Record

### Agent Model Used

Claude Haiku 4.5

### Debug Log

- Story created from comprehensive Epic 2.1 requirements analysis
- PUT endpoint implemented with full validation and error handling
- TodoItem component refactored to support interactive completion toggle with optimistic updates
- TodoList refactored into server + client components for proper state management
- 76 unit, component, and integration tests created (all passing)
- Build verified: TypeScript compilation, linting, and Next.js build all successful
- All 6 acceptance criteria verified through comprehensive test coverage

### Completion Notes

✅ **All Acceptance Criteria Met:**

- **AC 1**: PUT /api/todos/[id] endpoint updates completion state through API and persistence boundary
- **AC 2**: Completed tasks show visual change beyond color (strikethrough text + checkmark icon)
- **AC 3**: Loading state prevents duplicate submissions while request in-flight
- **AC 4**: Error recovery with plain-language messaging and retry button preserves user orientation
- **AC 5**: Completion control fully keyboard-accessible (Enter/Space support + visible focus)
- **AC 6**: UI and persisted state keep in sync (optimistic update + revert on error)

**Implementation Approach:**
- Created PUT route handler with Zod validation for `{ completed: boolean }` payload
- Implemented ClientComponent pattern: TodoList server component + TodoListClient for interactivity
- TodoItem component now handles optimistic updates with local state + error recovery
- Completion control is semantic `<button>` with keyboard support and visual focus indicator
- Error state rendered inline with retry action using calm Quiet Canvas styling
- Status indicator uses icon + text treatment (strikethrough) rather than color alone

**Testing Coverage:**
- Integration tests verify PUT endpoint success/failure paths and response envelope
- 22 component tests cover rendering, interaction, keyboard, error handling, and accessibility
- All 76 tests passing (0 failures)

**Build & Quality:**
- TypeScript compilation: ✓ Pass
- ESLint: ✓ Pass
- Next.js build: ✓ Success (routes properly configured)
- Test suite: ✓ 76/76 passing

### File List

**Created:**
- `src/app/api/todos/[id]/route.ts` - PUT endpoint handler with validation
- `src/features/todos/TodoListClient.tsx` - Client component for interactive state management
- `tests/integration/updateTodoEndpoint.test.ts` - API route and repository tests (13 tests)
- `tests/unit/TodoItem.test.tsx` - Component rendering, interaction, and accessibility tests (22 tests)

**Modified:**
- `src/features/todos/TodoItem.tsx` - Converted to client component with completion toggle, loading/error states
- `src/features/todos/TodoList.tsx` - Refactored to use TodoListClient for interactivity
- `src/lib/todoRepository.ts` - No changes (update method already existed and works correctly)

### Acceptance Criteria Validation Matrix

| AC | Requirement | Implementation | Test Coverage |
|----|-----------|-----------------|-----------------|
| 1 | API updates completion state | PUT /api/todos/[id] handler | updateTodoEndpoint integration tests |
| 2 | Visual change beyond color | Strikethrough + checkmark | TodoItem rendering tests |
| 3 | Loading + prevent duplicates | Button disabled + isLoading state | TodoItem interaction tests |
| 4 | Error recovery + retry | Inline error + retry button | TodoItem error handling tests (3 tests) |
| 5 | Keyboard accessible | Button with Enter/Space support | TodoItem keyboard tests (3 tests) + accessibility tests |
| 6 | State alignment | Optimistic + revert on error | TodoListClient integration + TodoItem state tests |

## Change Log

- **2026-04-10**: Story file created with comprehensive context for Story 2.1 implementation.
- **2026-04-13**: Story implementation complete - PUT endpoint, interactive TodoItem, client state management, comprehensive test coverage (76 tests passing), build verified.
