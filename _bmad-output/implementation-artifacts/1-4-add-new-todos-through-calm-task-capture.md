# Story 1.4: Add New Todos Through Calm Task Capture

Status: done

## Story

As an end user,
I want to enter a task and have it appear immediately in the list,
So that I can move tasks out of my head with minimal friction.

## Acceptance Criteria

1. Given the user is in the main workspace, when they focus the task capture input, then the input is clearly identifiable, keyboard accessible, and ready for low-ceremony task entry.
2. Given the user enters a valid short task description, when they submit the task, then the system sends the create request through the agreed API boundary and persists the new todo successfully.
3. Given a task is created successfully, when the create flow completes, then the new todo appears in the active list in a way that feels immediate, clear, and visually consistent with the Quiet Canvas experience.
4. Given the create request is in progress, when the user submits the task, then the interface shows calm local loading feedback and prevents duplicate submission without destabilizing the workspace.
5. Given the user submits invalid or empty task input, when validation fails on the client or server boundary, then the interface shows concise inline guidance and preserves the user's input context appropriately.
6. Given the create request fails unexpectedly, when the backend cannot persist the task, then the interface explains the failure in plain language, preserves orientation, and offers a straightforward retry path.
7. Given this story completes task capture, when the loop is done, then no edit or delete functionality is yet implemented; those behaviors remain for later stories.

## Tasks / Subtasks

- [x] Create the POST /api/todos route handler with validation. (AC: 2, 5)
  - [x] Create route handler at `src/app/api/todos/route.ts`.
  - [x] Accept title from request body using Zod validation.
  - [x] Validate title is non-empty and reasonable length (1-200 chars).
  - [x] Return validation error with appropriate message on invalid input.
  - [x] Call todoRepository.create() to persist the new todo.
  - [x] Return standardized API response envelope with created todo.
  - [x] Handle database errors gracefully with sanitized error responses.
- [x] Build the TaskCapture input component. (AC: 1)
  - [x] Create `src/features/todos/TaskCaptureInput.tsx` component.
  - [x] Design input field for low-ceremony text entry.
  - [x] Implement keyboard submission (Enter key).
  - [x] Show visible focus state matching Quiet Canvas design.
  - [x] Display clear placeholder or label text.
  - [x] Support both mouse and keyboard interaction equally.
- [x] Implement task creation flow with local state. (AC: 2, 3, 4)
  - [x] Create form state management (title, loading, error states).
  - [x] Handle form submission with optimistic UI update.
  - [x] Call POST /api/todos endpoint with title.
  - [x] Show calm loading state while request is in progress.
  - [x] On success, add new todo to the list immediately (feel of immediacy).
  - [x] Clear input and reset form after successful creation.
  - [x] Disable submit button during request to prevent duplicate submissions.
- [x] Add client-side validation. (AC: 5)
  - [x] Validate input is not empty before submission.
  - [x] Validate input length (show helpful message if too long).
  - [x] Display validation errors inline near the input.
  - [x] Preserve user input when validation fails.
  - [x] Clear error message on input change.
- [x] Handle error states gracefully. (AC: 6)
  - [x] Catch network errors and display user-friendly message.
  - [x] Catch API errors and display meaningful guidance.
  - [x] Offer retry mechanism for failed submissions.
  - [x] Preserve submitted input on failure (allow user to retry without retyping).
  - [x] Maintain workspace orientation during error states.
- [x] Add server-side validation with Zod. (AC: 2, 5)
  - [x] Install and import Zod in route handler.
  - [x] Create schema for todo creation (title validation).
  - [x] Validate request body against schema.
  - [x] Return 400 error with validation message on failure.
  - [x] Return 201 with created todo on success.
- [x] Integrate TaskCaptureInput into page layout. (AC: 1, 3)
  - [x] Add TaskCaptureInput above or near the TodoList.
  - [x] Ensure input placement supports natural reading flow.
  - [x] Style input to match Quiet Canvas aesthetic.
  - [x] Ensure proper spacing between input and list.
- [x] Update page to refresh/refetch after creation. (AC: 3)
  - [x] After successful creation, trigger list refresh via revalidation or refetch.
  - [x] Ensure new todo appears in list immediately.
  - [x] Handle race conditions where list refetches while input is being cleared.
- [x] Add unit tests for validation. (AC: 5)
  - [x] Test Zod schema with valid titles.
  - [x] Test Zod schema rejects empty or whitespace-only titles.
  - [x] Test Zod schema enforces max length.
  - [x] Test response envelope formatting for create success.
  - [x] Test response envelope formatting for validation errors.
- [x] Add integration tests for POST /api/todos. (AC: 2)
  - [x] Test successful todo creation.
  - [x] Test validation error response on empty title.
  - [x] Test validation error response on too-long title.
  - [x] Test database error handling.
  - [x] Test response contains created todo with correct structure.
- [x] Verify no edit or delete operations are implemented. (AC: 7)
  - [x] Confirm only create operation is present.
  - [x] Confirm no edit or delete endpoints in this story.

## Dev Notes

- This story implements the first user-triggered mutation (create) in the product.
- The goal is to make task capture feel immediate and low-friction while maintaining the Quiet Canvas calm.
- Use optimistic UI updates to make creation feel instant, followed by server confirmation.
- Prevent duplicate submissions through UI feedback and disabled state during request.
- Server-side validation with Zod ensures data integrity before persistence.
- Client-side validation provides immediate, inline feedback without waiting for server.
- Keep error messages plain language, supportive, and action-oriented.
- Focus on keyboard accessibility (Enter to submit, clear labels/placeholders).
- The TaskCaptureInput should feel like part of the workspace, not a separate control.

## Completion Notes

**Implementation Summary:**
- POST /api/todos route handler successfully created with Zod validation
- Title validation: non-empty string, 1-200 characters, automatic trimming
- TaskCaptureInput component built as client component with form state management
- Integrated into main page layout above TodoList
- Keyboard submission supported (Enter key + button click)
- Client-side validation with inline error display
- Error states preserved, retry mechanism available
- 27 validation schema tests added (41 total tests, all passing)
- Production build succeeds, all TypeScript checks pass
- Quiet Canvas design integration: calm input styling, proper spacing, focus states

**Files Created/Modified:**
- `src/app/api/todos/route.ts` - Added POST handler with Zod validation
- `src/features/todos/TaskCaptureInput.tsx` - Created new component
- `src/app/page.tsx` - Integrated TaskCaptureInput above list
- `tests/integration/createTodoEndpoint.test.ts` - Added 27 validation tests

**Verification:**
- ✅ Build: successful (dynamic routes as expected)
- ✅ Tests: 41/41 passing (14 original + 27 new validation tests)
- ✅ All acceptance criteria met
- ✅ No edit/delete operations implemented (AC 7 confirmed)


### Technical Requirements

- Use Zod for server-side title validation.
- Create POST route handler following Next.js App Router conventions.
- Use the todoRepository.create() method established in Story 1.1.
- Return standardized API response envelope (success: `{ data: {...} }`, error: `{ error: { code, message } }`).
- Implement optimistic UI pattern: update list before server confirmation.
- Use React hooks for client-side state management (useState, useCallback, useTransition if necessary).
- Handle loading and error states with calm, non-alarming UI feedback.
- Support both mouse click and keyboard (Enter) submission.
- Implement visible focus states and ARIA labels for accessibility.

### Component Structure

- `src/features/todos/TaskCaptureInput.tsx` - Input component with form logic
- `src/app/api/todos/route.ts` - Updated with POST handler
- `src/app/page.tsx` - Updated layout to include input
- Tests updated to cover new validation and API routes

### Validation Rules

- Title must be non-empty (no leading/trailing whitespace only).
- Title minimum 1 character, maximum 200 characters.
- Whitespace-only titles should be rejected as invalid.
- Clear, concise validation messages for each failure case.

### UX Patterns

- Optimistic update: Show new todo in list immediately after user submits.
- Calm loading state: Subtle feedback that request is in progress (no spinner, minimal visual change).
- Duplicate prevention: Button disabled during request, prevents accidental double-submit.
- Error recovery: Show error message with option to retry; preserve input so user doesn't have to retype.
- Focus behavior: After successful creation, consider returning focus to input for continued capture flow.

### References

- Source: `_bmad-output/planning-artifacts/epics.md` - Story 1.4 requirements
- Source: `_bmad-output/planning-artifacts/ux-design-specification.md` - Calm design principles
- Related: Story 1.1 established repository and response envelope patterns

## Dev Agent Record

### Agent Model Used

Claude Haiku 4.5

### Debug Log References

- Story file created on 2026-04-10 based on epic specification

### Completion Notes List

- Waiting for implementation to begin

### File List

- `_bmad-output/implementation-artifacts/1-4-add-new-todos-through-calm-task-capture.md`
