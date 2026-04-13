# Story 2.2: Delete Tasks Without Losing Orientation

Status: ready-for-dev

## Story

As an end user,
I want to remove a task cleanly from the list,
So that I can keep the workspace current without confusion or clutter.

## Acceptance Criteria

1. **Given** a todo is visible in the task list
   **When** the user triggers the delete action for that todo
   **Then** the system sends the delete request through the agreed API and persistence boundary

2. **Given** the frontend architecture standardizes client-side API orchestration
   **When** the delete interaction is implemented
   **Then** the client-side fetch lifecycle and any post-delete refresh behavior use the shared `useFetch` hook pattern rather than bespoke loading and error state wiring

3. **Given** the delete action succeeds
   **When** the backend confirms removal
   **Then** the todo is removed from the visible list and the workspace remains visually stable and easy to understand

4. **Given** the delete action is in progress
   **When** the user initiates deletion
   **Then** the interface shows local action feedback and prevents conflicting repeated delete attempts for the same item until the request resolves

5. **Given** the delete action fails
   **When** the backend cannot remove the todo
   **Then** the todo remains visible, the user sees a clear inline failure message, and a straightforward retry path is available

6. **Given** deletion is a destructive action
   **When** the delete control is presented
   **Then** it is visually restrained relative to primary task actions and does not create unnecessary anxiety or noise

7. **Given** keyboard accessibility is required for core task actions
   **When** the delete control receives focus and is activated through keyboard interaction
   **Then** the action remains operable, visible, and understandable without pointer input

## Tasks / Subtasks

- [ ] Implement the DELETE /api/todos/[id] endpoint for removing todos. (AC: 1)
  - [ ] Create route handler at `src/app/api/todos/[id]/route.ts` with DELETE support.
  - [ ] Extract the todo ID from the route parameter.
  - [ ] Call todoRepository.deleteTodo(id) to remove the todo from persistence.
  - [ ] Validate that the todo exists before attempting deletion; return 404 if not found.
  - [ ] Return standardized response envelope: `{ data: { success: true, id: deletedId } }` on success.
  - [ ] Handle validation errors (400), not-found errors (404), and server errors (500) appropriately.

- [ ] Add deleteTodo method to the repository layer. (AC: 1, 3)
  - [ ] Add `deleteTodo(id: string)` method to `src/lib/todoRepository.ts`.
  - [ ] Use Prisma's `prisma.todo.delete({ where: { id } })` to remove the todo.
  - [ ] Return the deleted todo object (for confirmation/logging or future undo feature).
  - [ ] Handle not-found errors gracefully (throw or return error state).
  - [ ] Ensure method signature is consistent with other repository methods (e.g., `updateTodo`).

- [ ] Create a delete control in the TodoItem component. (AC: 6, 7)
  - [ ] Add a delete button or similar control to the TodoItem component.
   - [ ] Use the shared `Button` component from `src/components/ui/Button.tsx` for the delete control.
  - [ ] Style the delete button as visually restrained (softer/smaller than primary actions).
  - [ ] Use an appropriate icon or label (e.g., "Delete", trash icon, or "Remove").
  - [ ] Support keyboard activation (Enter, Space) on the delete button.
  - [ ] Ensure visible focus state when the button receives keyboard focus.

- [ ] Implement delete action in TodoList using the useFetch hook. (AC: 2, 3, 4, 5)
  - [ ] Use the shared `useFetch` hook to manage delete request state (loading, error, data).
  - [ ] When user clicks delete, send DELETE request to `/api/todos/[id]`.
  - [ ] Show calm loading feedback (disable button, optional subtle spinner) while delete is in progress.
  - [ ] Prevent duplicate delete attempts by disabling the control during in-flight state.
  - [ ] On success, remove the todo from the visible list (update local state).
  - [ ] On failure, keep the todo visible, show inline error message, and provide retry button.
  - [ ] Ensure list layout remains stable and clear after deletion (no jarring reflow).

- [ ] Add error messaging and recovery UI for delete failures. (AC: 5, 6)
  - [ ] Display a clear, inline error message if delete fails (e.g., "Failed to delete task. Try again?").
  - [ ] Keep error message calm and consistent with Quiet Canvas aesthetic (no alarms).
  - [ ] Provide a nearby retry button that re-attempts the delete operation.
  - [ ] Allow user to dismiss error or trigger retry; do not auto-dismiss after timeout.
  - [ ] Preserve the task in the list with error state until retry succeeds or user navigates away.

- [ ] Ensure visual restraint of delete control. (AC: 6)
  - [ ] Style delete button softer/smaller than primary actions (e.g., completion button).
  - [ ] Use muted color or secondary button styling to avoid visual emphasis.
  - [ ] Place delete control away from primary task interactions (e.g., to the side or in an actions area).
  - [ ] Keep the delete action available but not dominant in the TodoItem layout.

- [ ] Write unit tests for the DELETE endpoint and repository. (AC: 1)
  - [ ] Test DELETE endpoint: successful deletion, not-found (404), server errors (500).
  - [ ] Test repository `deleteTodo`: verify Prisma.delete is called correctly.
  - [ ] Test repository `deleteTodo`: verify not-found errors are handled appropriately.
  - [ ] Test response envelope: confirm standard success/error format for all outcomes.
  - [ ] Test that deleted todo is confirmed removed (if applicable).

- [ ] Write component and integration tests for delete interaction. (AC: 2, 3, 4, 5, 6, 7)
  - [ ] Test TodoItem rendering with delete button present.
  - [ ] Test keyboard interaction (Enter, Space) on the delete button.
  - [ ] Test delete action success: todo removed from list, layout stable.
  - [ ] Test delete action failure: todo remains visible, error message shown, retry button available.
  - [ ] Test loading state and duplicate-prevention during in-flight delete.
  - [ ] Test useFetch hook integration: verify hook state is used correctly for loading/error handling.
  - [ ] Test accessibility: delete button has visible focus, keyboard operability, semantic meaning.
  - [ ] Test that delete control is visually restrained (not emphasized like primary actions).

- [ ] Verify accessibility compliance and keyboard operability. (AC: 7)
  - [ ] Ensure delete button has sufficient contrast with surrounding elements.
  - [ ] Verify focus order: delete button is reachable and focus is visible.
  - [ ] Test keyboard navigation and activation (Enter, Space) on delete button.
   - [ ] Confirm the shared `Button` component renders an accessible semantic button element for this control (not a `<div>` or unsemantic control).
  - [ ] Verify delete control does not create anxiety or visual stress through its styling.

## Dev Notes

### Overview

This story implements the second **state-mutation** flow for the todo application: the ability to delete a task. Unlike the completion action (Story 2.1) which toggles state, deletion is **destructive**—it removes the item entirely from the list. This requires careful attention to user orientation, error recovery, and visual restraint so the action does not create unnecessary anxiety.

### Key Technical Context

- **API Pattern**: DELETE `/api/todos/[id]` with proper error handling for not-found and server errors.
- **Backend**: `todoRepository.deleteTodo(id)` method persists the removal to SQLite via Prisma.
- **Frontend State**: Remove todo from local list on success; keep it visible with error state on failure.
- **useFetch Hook**: This story introduces **mandatory use of the shared `useFetch` hook** (AC 2) for API state management. This is a change from Story 2.1's pattern—standardize on `useFetch` to avoid per-component fetch wiring.
- **Loading Feedback**: Subtle, local, non-alarming (consistent with Quiet Canvas calm aesthetic).
- **Error Recovery**: Inline error message + nearby retry action; user never loses the task from view until deletion succeeds.
- **Accessibility**: Delete control must be keyboard-operable, have visible focus, and be visually restrained.
- **Visual Restraint**: Delete is destructive, so it should not be visually emphasized or compete with primary task actions (completion, list viewing).

### Design Patterns from Previous Stories

**From Story 2.1 (Complete Tasks):**
- Optimistic update pattern: immediate local change, revert on error.
- Inline error messaging with retry button (reuse the same UI pattern).
- Loading state prevents duplicate submissions.
- Keyboard accessibility for core actions.

**New Pattern for This Story:**
- **Mandatory useFetch Hook**: Rather than duplicating fetch logic in each component, use the shared `useFetch` hook.
- **Destructive Action Styling**: Visual restraint for delete (softer, smaller, less prominent than primary actions).
- **Permanent Removal**: Unlike completion (which is reversible), deletion is permanent—keep the item visible during error states so user is never confused about whether it was deleted.

### Component Interaction Flow

1. **User clicks delete button** → TodoList calls delete handler with todo ID
2. **useFetch initiates request** → Loading state set, button disabled
3. **API call** → DELETE `/api/todos/[id]`
4. **Success response** → Remove todo from list, update local state
5. **Error response** → Keep todo visible, show inline error message, enable retry button
6. **Retry** → Same flow from step 2 (useFetch re-runs mutation)

### useFetch Hook Contract

The `useFetch` hook should provide:
- `data`: Result of the operation (for delete: the deleted todo or success confirmation)
- `loading`: Boolean indicating request is in-flight
- `error`: Error message or null
- `refetch` or `mutate`: Function to re-run the operation (for retry)

This story assumes `useFetch` already exists (from earlier stories) or will be created as a prerequisite. Check if it exists in `src/hooks/useFetch.ts`.

### Architecture Compliance

- **Route Handler**: `src/app/api/todos/[id]/route.ts` extends existing handler with DELETE support.
- **Repository**: `todoRepository.deleteTodo(id)` follows same pattern as `updateTodo`.
- **Response Envelope**: Standardized `{ data: {...} }` or `{ error: {...} }` from `apiResponse` utility.
- **Error Handling**: 400 (validation), 404 (not found), 500 (server error) mapped appropriately.
- **Component Structure**: Delete interaction managed in TodoList and TodoItem; useFetch hook orchestrates API calls.
- **Testing**: Unit tests for route + repo in `tests/integration/`; component tests in `tests/unit/` or co-located.

### Technical Requirements

- **Next.js Route Handler (DELETE)**: Handle `[id]` dynamic route parameter; call repository; return standardized response.
- **Repository Method**: `deleteTodo(id: string)` calls Prisma delete and handles not-found.
- **Prisma Query**: `prisma.todo.delete({ where: { id } })`.
- **useFetch Hook**: Must be called from TodoList or TodoListClient to manage delete request state.
- **Component Props**: TodoItem accepts delete callback prop; calls parent handler on delete button click.
- **Keyboard Support**: Delete control uses the shared `Button` component and preserves native keyboard handling (Enter, Space).
- **Loading State**: Button disabled during delete; optional spinner; no jarring changes.
- **Error Display**: Inline, calm, near the affected task; plain English; retry button visible.
- **Visual Restraint**: Delete button softer/smaller than completion button; secondary styling; not visually dominant.
- **List Stability**: After delete, remaining todos should maintain position (no sudden list reflow).

### File Structure

- `src/app/api/todos/[id]/route.ts` — Extend DELETE handler (or add if not present)
- `src/lib/todoRepository.ts` — Add `deleteTodo` method
- `src/features/todos/TodoItem.tsx` — Add delete `Button` with keyboard support
- `src/features/todos/TodoListClient.tsx` — Orchestrate delete using useFetch hook
- `src/hooks/useFetch.ts` — Shared hook for API state management (assumed to exist; verify before starting)
- `tests/integration/deleteTodoEndpoint.test.ts` — API route tests
- `tests/unit/todoRepository.test.ts` — Extend with `deleteTodo` tests
- `tests/unit/TodoItem.test.tsx` — Add delete button interaction tests

### Previous Story Intelligence

**From Story 2.1 (Complete Tasks):**
- PUT endpoint pattern established; DELETE follows similar structure.
- TodoItem component accepts props for user interactions.
- TodoList manages optimistic state updates and error recovery.
- Error messages follow calm, inline pattern (reuse this styling).
- Keyboard accessibility established (apply same approach to delete button).

**From Story 1.4 (Task Capture):**
- POST endpoint pattern with validation and error envelope.
- Zod validation at API boundaries.
- useFetch or similar pattern for API calls (verify which pattern is already in use).

**From Story 1.1-1.3 Foundation:**
- Prisma/SQLite setup already in place.
- API response envelope utility established.
- Repository pattern central to all data access.
- Next.js route handler conventions established.

### Git Intelligence (Recent Pattern Observations)

- Previous stories added route handlers in `src/app/api/todos/` with support for GET, POST, PUT.
- Repository methods (`updateTodo`, `createTodo`) follow consistent naming: verb + noun.
- Components in `src/features/todos/` handle UI state and user interaction; TodoList and TodoItem are the primary components.
- Tests co-located or in `tests/` folder with matching names.
- Error handling follows `apiResponse` utility for consistency.
- useFetch or custom fetch hooks manage API state; previous stories may show which pattern is preferred.

### Latest Tech Information

- **Next.js 16.2.3**: DELETE method handled in route handlers; dynamic routes with `[id]` syntax for route parameters.
- **Prisma 7.7.0**: `prisma.todo.delete()` is the standard method for removal; by default returns the deleted record.
- **React (via Next.js App Router)**: Use hooks like `useState`, `useCallback` for local state; useFetch hook should abstract fetch logic.
- **React Testing Library**: Test user-visible behavior (delete button click, item removed from list, error states); avoid testing implementation details.
- **Keyboard Accessibility**: Shared `Button` usage must preserve native keyboard activation (Enter and Space) and visible focus styles (for example with `:focus` or `:focus-visible`).

### Glossary / Terminology

- **Destructive Action**: An operation that permanently removes data (deletion vs. toggling state).
- **In-Flight**: Request sent to server but response not yet received.
- **Delete Control**: The button or clickable element that triggers task deletion.
- **Loading Feedback**: Visual indication that delete is in progress (disabled button, optional spinner).
- **Error Recovery**: Mechanism to retry a failed delete operation without losing the todo from view.
- **Visual Restraint**: Design pattern where destructive/secondary actions are visually softer/smaller than primary actions.
- **Workspace Stability**: The layout should not reflow or destabilize suddenly while an action is in progress or error is displayed.

### Notes on Scope and Boundaries

- This story implements deletion (permanent removal) only; does not include soft deletes or undo functionality.
- Completion control (toggling completed state) is covered in Story 2.1; do not modify that flow.
- Error recovery and loading feedback are part of this story's scope for the delete action.
- Accessibility for the delete control is in scope; broader accessibility review happens in Story 2.4.
- Destructive action confirmation (e.g., "Are you sure?") is **not in MVP scope**; user can retry from error state if they accidentally delete.
- Do not add audit logging, soft deletes, or permissions checks in this story.

### Testing Strategy

1. **API Route Tests**: Mock Prisma, test happy path (success), not-found (404), server error (500); verify response envelope.
2. **Repository Tests**: Test `deleteTodo` method with Prisma mocking; verify correct delete query and return value.
3. **Component Tests**: Test TodoItem renders delete button; keyboard interaction (Enter, Space); button styling and accessibility.
4. **Integration Tests**: Test TodoList + TodoItem + useFetch interaction; delete success (item removed from list), error (item stays, error message shown, retry works).
5. **Accessibility Tests**: Verify delete button has visible focus, keyboard operability, sufficient contrast, semantic meaning.
6. **Acceptance Criteria Validation**: Ensure all 7 ACs are verified by at least one test (unit, component, or integration).

### Risks & Mitigation

1. **Accidental Deletion**: User clicks delete unintentionally; no confirmation dialog provided.
   - **Mitigation**: Delete action does not need confirmation in MVP; user can retry from error state if uncertain. Keep delete button visually restrained so it is not accidentally clicked.
2. **Visual Dominance**: Delete button appears too prominent, creating anxiety or confusion.
   - **Mitigation**: Style delete button as secondary/softer; place it away from primary actions; use muted color.
3. **Duplicate Submissions**: User rapidly clicks delete button, sending multiple requests.
   - **Mitigation**: Disable button during in-flight state (via useFetch `loading` flag); only enable after response.
4. **Silent Failures**: Delete request fails but user does not see error or retry option.
   - **Mitigation**: Inline, visible error message + nearby retry button; no error auto-dismiss timeout.
5. **List Reflow**: After delete, remaining todos shift position unexpectedly, disorienting user.
   - **Mitigation**: Ensure list layout is stable by calculating heights appropriately; avoid sudden height changes.
6. **useFetch Integration**: If useFetch hook does not exist or has incompatible interface, implementation could be blocked.
   - **Mitigation**: Verify useFetch exists and confirm its contract (`data`, `loading`, `error`, `refetch`) before starting. If it does not exist, create it (should be a simple custom hook similar to Story 2.1's pattern).

## Acceptance Criteria Mapping

| AC # | Task(s) Implementing | Tested By |
|------|----------------------|-----------|
| 1 | DELETE endpoint + repository | API route tests, integration tests |
| 2 | useFetch hook integration | Component & integration tests |
| 3 | List removal on success | Integration tests, component tests |
| 4 | Loading state + prevent duplicates | Component tests, integration tests |
| 5 | Error message + retry | Integration tests, error state tests |
| 6 | Visual restraint of delete control | Component rendering tests, visual inspection |
| 7 | Keyboard accessibility | Keyboard interaction tests, a11y tests |

## Dev Agent Record

### Agent Model Used

Claude Haiku 4.5

### Debug Log

- Story 2.2 created from comprehensive Epic 2.2 analysis
- DELETE endpoint + repository implementation pending
- useFetch hook to be integrated (verify existing hook or create if needed)
- Visual restraint pattern applied to delete control (secondary styling, away from primary actions)
- Error recovery pattern consistent with Story 2.1
- Keyboard accessibility built in via shared `Button` component semantics

### Completion Notes

_Pending developer implementation. Story ready for dev agent to execute._

## File List

_To be populated during implementation._

**Created:**
- (pending)

**Modified:**
- (pending)

**Deleted:**
- (pending)

## Change Log

- **2026-04-13**: Story created with comprehensive developer context, acceptance criteria, testing strategy, and risk mitigation.

---

## Project Context Reference

### Technology Stack
- **Frontend**: React (Next.js 16.2.3 App Router)
- **Backend**: Next.js Route Handlers with TypeScript
- **Persistence**: Prisma 7.7.0 + SQLite
- **Validation**: Zod 4.3.6
- **Testing**: Vitest + React Testing Library
- **Styling**: Tailwind CSS

### Architectural Patterns
- **API**: REST-style Route Handlers with standardized error envelope
- **Data Access**: Repository pattern (`todoRepository.ts`) centralizes Prisma
- **State Management**: useFetch hook for API state + local React state for UI
- **Components**: Feature-oriented structure under `src/features/todos/`
- **Error Handling**: Consistent "code + message + details" envelope; 400/404/500 status codes

### Code Quality Standards
- **TypeScript**: Strict mode enabled; all types explict
- **Testing**: Unit + component + integration coverage; 70%+ code coverage target
- **Accessibility**: WCAG AA oriented; keyboard accessible core actions; semantic HTML
- **Linting**: ESLint enforced; no warnings ignored
- **Documentation**: Inline comments for complex logic; stories document 'why' decisions

### Quiet Canvas Design System
- **Color**: Warm off-white/stone background, deep charcoal text, muted slate-blue accent for primary actions, sage subdued completion state
- **Typography**: Manrope font; hierarchy through spacing, scale, weight
- **Spacing**: 8px base unit; generous padding, clear grouping
- **Components**: Low-ceremony input, clear state transitions, calm feedback patterns
- **Principle**: Reduce visual noise; let clarity and spacing do the UX work
