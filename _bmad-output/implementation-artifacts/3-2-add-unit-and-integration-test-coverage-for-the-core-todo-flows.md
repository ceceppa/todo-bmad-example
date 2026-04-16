# Story 3.2: Add Unit and Integration Test Coverage for the Core Todo Flows

Status: review

## Story

As a developer,
I want automated tests around the main application logic and API behavior,
So that I can validate changes confidently and maintain quality.

## Acceptance Criteria

1. **Given** the core todo flows for reading, creating, completing, and deleting tasks are implemented
   **When** the test suite is expanded
   **Then** unit and integration tests cover the main validation, repository, and route-handler behavior for those flows

2. **Given** the architecture defines repository boundaries and standardized API responses
   **When** automated tests are written
   **Then** they verify expected success responses, validation failures, not-found handling where relevant, and protection against invalid state changes

3. **Given** the project requires meaningful quality gates
   **When** the unit and integration test commands are run
   **Then** they execute successfully through the documented project workflow and contribute toward the minimum coverage target

4. **Given** future development depends on confidence in state integrity
   **When** tests are written for core task actions
   **Then** they verify that persisted state and visible application state remain aligned under normal and error conditions

5. **Given** the product includes accessibility- and UX-sensitive interaction behavior
   **When** component-level tests are added where practical
   **Then** they validate important rendering states such as empty, loading, error, active, and completed presentations without requiring full browser-level execution

6. **Given** this story establishes code-level quality coverage
   **When** it is completed
   **Then** browser-level journey validation and containerized execution remain part of later stories in this epic

## Tasks / Subtasks

### Task 1: Add API route unit tests for todo endpoints
- [x] Add tests for `GET /api/todos` success and error paths (AC: 1, 2)
- [x] Add tests for `POST /api/todos` success and validation failure paths (AC: 1, 2)
- [x] Add tests for `PUT /api/todos/[id]` success, invalid ID, not-found, and validation failure paths (AC: 1, 2)
- [x] Add tests for `DELETE /api/todos/[id]` success, invalid ID, and not-found paths (AC: 1, 2)

### Task 2: Strengthen repository unit tests
- [x] Add or expand tests for repository `create`, `findById`, and `update` operations (AC: 1, 4)
- [x] Validate state integrity and persistence assumptions in repository behavior (AC: 4)

### Task 3: Add core flow integration coverage
- [x] Add integration test for create -> list -> complete -> delete workflow (AC: 1, 4)
- [x] Add integration tests for representative error paths (validation/not found) through route handlers (AC: 2)
- [x] Validate response envelope shape for success and error flows in integration context (AC: 2)

### Task 4: Verify coverage and quality gate
- [x] Configure or validate coverage threshold for core business logic target (>=70%) (AC: 3)
- [x] Ensure `npm test` and `npm run test:coverage` complete successfully (AC: 3)

### Task 5: Final validation and story documentation
- [x] Validate all acceptance criteria against implemented tests (AC: 1-6)
- [x] Update story file sections: File List, Completion Notes, Change Log, and Status

## Dev Notes: Developer Guidance

- Prefer route-handler unit tests that mock `todoRepository` to isolate request/response behavior.
- Keep integration coverage focused on end-to-end data transitions and envelope correctness.
- Preserve existing testing stack and conventions (Vitest + existing test folder structure).
- Do not add new dependencies for this story.

## Dev Agent Record

### Completion Notes

- ✅ Story 3-2 implementation completed on 2026-04-16.
- Added true route-handler unit tests for all todo API endpoints (`GET`, `POST`, `PUT`, `DELETE`) with success and error-path assertions.
- Expanded repository unit coverage to include `create`, `findById`, and `update` behavior, including persistence checks.
- Added integration workflow coverage for create -> list -> complete -> delete using actual route handlers and Prisma-backed state transitions.
- Added explicit Vitest coverage thresholds at 70% for statements/branches/functions/lines as a quality gate.
- Validation results:
   - `npm test -- --run`: 130 passing tests across 18 files
   - `npm run test:coverage -- --run`: 130 passing tests, 97.46% statements / 89.63% branches / 98.18% functions / 97.46% lines
   - API and repository layers exceed the story's minimum 70% core coverage target.

### Debug Log

- 2026-04-16: Story file created from sprint plan acceptance criteria because artifact was missing.
- 2026-04-16: Added `tests/unit/todoApiRoutes.test.ts` with mocked repository-based endpoint unit coverage.
- 2026-04-16: Added `tests/integration/coreTodoWorkflow.test.ts` for full workflow and error-path integration validation.
- 2026-04-16: Expanded `tests/unit/todoRepository.test.ts` for `create`, `findById`, and `update` scenarios.
- 2026-04-16: Added coverage thresholds to `vitest.config.ts` and verified all tests plus coverage pass.

## File List

- `_bmad-output/implementation-artifacts/3-2-add-unit-and-integration-test-coverage-for-the-core-todo-flows.md` (created)
- `_bmad-output/implementation-artifacts/sprint-status.yaml` (updated story status)
- `tests/unit/todoApiRoutes.test.ts` (created)
- `tests/integration/coreTodoWorkflow.test.ts` (created)
- `tests/unit/todoRepository.test.ts` (updated)
- `vitest.config.ts` (updated with minimum coverage thresholds)

## Change Log

- **[2026-04-16]** Story artifact created and moved to in-progress for implementation execution.
- **[2026-04-16]** Implemented Story 3-2 test coverage scope:
   - Added unit tests for todo route handlers (`GET`, `POST`, `PUT`, `DELETE`)
   - Added integration workflow coverage for create/list/complete/delete
   - Expanded repository unit tests for `create`, `findById`, and `update`
   - Added coverage thresholds (70%) and validated full test + coverage runs
   - Updated story status to review

## Status

**Current:** review
**Last Updated:** 2026-04-16
