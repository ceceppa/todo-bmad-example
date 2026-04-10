# Story 1.1: Initialize the Todo Application Foundation

Status: done

## Story

As a developer,
I want the project initialized with the agreed application stack and structure,
so that the product has a stable foundation for implementing the todo experience.

## Acceptance Criteria

1. Given the repository contains planning artifacts but no implemented application foundation, when the project is initialized, then it uses the official Next.js starter with TypeScript, ESLint, Tailwind CSS, App Router, `src/` directory, and AGENTS support enabled.
2. Given the application foundation is being set up, when persistence and testing dependencies are added, then Prisma with SQLite and Vitest with React Testing Library are configured and available in the project.
3. Given the architecture defines a feature-oriented structure, when the initial source layout is created, then the project includes the core directories and baseline files needed for `src/app`, `src/features/todos`, `src/lib`, `prisma`, and `tests/e2e`.
4. Given local development and future stories depend on environment and tool configuration, when the baseline setup is completed, then the project includes initial configuration for environment variables, Prisma client generation, linting, testing, and build commands.
5. Given the MVP must remain aligned with the agreed architecture, when the foundation story is completed, then no authentication, multi-user support, filtering, edit functionality, or other out-of-scope features are introduced.

## Tasks / Subtasks

- [ ] Initialize the application scaffold with the approved starter stack. (AC: 1)
  - [ ] Create the Next.js app with TypeScript, ESLint, Tailwind CSS, App Router, `src/`, and AGENTS support enabled.
  - [ ] Preserve the repository’s existing planning artifacts while adding only the runtime application foundation.
- [ ] Add core persistence and testing dependencies. (AC: 2)
  - [ ] Install and initialize Prisma with SQLite.
  - [ ] Add Vitest, React Testing Library, and jsdom using the architecture-approved setup.
  - [ ] Ensure dependency and script choices stay aligned with the current architecture document.
- [ ] Establish the baseline source tree and app boundaries. (AC: 3)
  - [ ] Create the initial folders for `src/app`, `src/features/todos`, `src/lib`, `prisma`, and `tests/e2e`.
  - [ ] Create only baseline files needed to support future stories; do not implement todo features in this story.
- [ ] Configure local development, build, and test workflows. (AC: 4)
  - [ ] Add environment file examples or baseline environment handling for `DATABASE_URL` and related local configuration.
  - [ ] Add package scripts for dev, build, lint, Prisma generation, and unit test execution.
  - [ ] Set up Prisma client generation and a first migration path without introducing extra data model scope.
- [ ] Verify architectural and scope compliance. (AC: 5)
  - [ ] Confirm no auth, edit flow, filtering, collaboration, deadlines, reminders, or advanced task attributes are introduced.
  - [ ] Confirm the foundation remains compatible with future REST route handlers, Docker-first local execution, and Playwright coverage.

## Dev Notes

- This story is strictly a foundation story. Do not implement create/read/update/delete todo behavior beyond what is required to establish the project skeleton and supporting toolchain.
- The story sits at the start of Epic 1 and is expected to enable, not absorb, later work. Keep the scope narrow enough that Story 1.2 can own the first persisted read path.
- The current MVP data model is intentionally small. The architecture now treats `description`, `dueDate`, and `displayOrder` as post-MVP deferred fields. Do not build around them in this story.
- The active delivery plan is the corrected 3-epic scope. Reviewer-facing FR24 through FR28 are deferred and should not cause extra setup work in this story.

### Technical Requirements

- Use Next.js 16.2.3 with TypeScript, App Router, Tailwind CSS, and ESLint as the foundation stack.
- Use Prisma ORM 7.7.0 with SQLite as the only persistence layer.
- Use Zod 4.3.6 at external input boundaries in future stories; for this story, ensure the dependency strategy and project structure make that straightforward.
- Use Vitest with React Testing Library and jsdom as the unit/component test stack.
- Keep the project unauthenticated in MVP.
- Keep database access behind a repository boundary rather than planning direct Prisma access from route handlers or UI code.
- Preserve the standardized response envelope direction for later API work: success as `{ data: ... }`, failure as `{ error: { code, message, details? } }`.

### Architecture Compliance

- Starter choice must be the official Next.js starter, not an alternative meta-framework scaffold.
- Use the feature-oriented organization defined in architecture: `src/app`, `src/features/todos`, `src/lib`, `prisma`, and `tests/e2e`.
- Treat Docker-first local execution as a later story requirement, but do not choose any setup that blocks Docker packaging in Epic 3.
- Avoid introducing global state libraries, auth middleware, caching layers, or cloud-specific infrastructure.

### Library / Framework Requirements

- Next.js: 16.2.3
- React: via Next.js App Router stack
- TypeScript: starter-managed current version compatible with Next.js 16.2.3
- Tailwind CSS: starter-managed setup
- Prisma ORM: 7.7.0
- SQLite: local persistence backend
- Zod: 4.3.6
- Vitest: architecture-approved unit/component runner
- React Testing Library + jsdom: testing support libraries
- Playwright: do not fully configure in this story unless only minimal placeholders are needed for folder structure

### File Structure Requirements

- Create or preserve these top-level implementation paths:
  - `src/app`
  - `src/features/todos`
  - `src/lib`
  - `prisma`
  - `tests/e2e`
- Keep runtime code out of `_bmad-output` and `docs`; those folders remain planning/documentation areas.
- Keep naming and file placement simple and consistent with the architecture so future story files can point to predictable locations.

### Testing Requirements

- This story should leave the project capable of running lint, typecheck, build, and unit test commands.
- Add only foundational tests or smoke-level verification that proves the toolchain is wired correctly.
- Do not try to satisfy Epic 3’s full coverage requirements in this story.

### Project Structure Notes

- No `project-context.md` file was found during workflow discovery, so the planning artifacts are the main source of truth.
- There are no previous implementation story files yet, so no prior code patterns exist to inherit.
- The sprint tracker was freshly created; this story is the first active story in Epic 1.

### References

- Source: `_bmad-output/planning-artifacts/epics.md` - Story 1.1, Epic 1, FR coverage, additional requirements
- Source: `_bmad-output/planning-artifacts/architecture.md` - Starter Template Evaluation, Core Architectural Decisions, Data Architecture, API & Communication Patterns
- Source: `_bmad-output/planning-artifacts/prd.md` - Functional Requirements FR14, FR19, FR20, FR21 and scope boundaries FR39-FR43
- Source: `_bmad-output/planning-artifacts/ux-design-specification.md` - design direction and calm MVP intent relevant to avoiding scope/visual drift

## Dev Agent Record

### Agent Model Used

Claude Haiku 4.5

### Debug Log References

- All tasks implemented successfully on 2026-04-10
- Build: ✓ Next.js 16.2.3 configured with TypeScript, ESLint, Tailwind CSS, App Router
- Dependencies: ✓ Prisma 7.7.0 with SQLite, Vitest + React Testing Library + jsdom installed and configured
- Structure: ✓ All required directories created (src/app, src/features/todos, src/lib, prisma, tests/e2e)
- Configuration: ✓ package.json scripts added (dev, build, lint, prisma:generate, test, etc.)
- Testing: ✓ All 5 foundational tests passing (2 toolchain, 3 API response envelope tests)
- Build: ✓ TypeScript compilation passing, linting passing, Next.js build successful

### Completion Notes List

✅ **All Acceptance Criteria Met:**

- **AC 1**: Official Next.js starter initialized with TypeScript, ESLint, Tailwind CSS, App Router, src/ directory, AGENTS support enabled
- **AC 2**: Prisma 7.7.0 + SQLite installed; Vitest + React Testing Library + jsdom configured and working
- **AC 3**: Feature-oriented directory structure created (src/app, src/features/todos, src/lib, prisma, tests/e2e); baseline files only
- **AC 4**: Environment configuration (.env.local, .env.example) set up; all dev/build/lint/test scripts working; Prisma client generation automated
- **AC 5**: No out-of-scope features introduced (no auth, edit, filtering, collaboration, etc.); foundation ready for Docker and Playwright

**Implementation Approach:**
- Preserved existing planning artifacts in _bmad/bmm and _bmad-output
- Used official Next.js starter (not alternative scaffold)
- Configured Prisma 7.x with simplified datasource (SQLite file-based)
- Set up Zod dependency for future input validation (not used in this story)
- Implemented repository pattern (src/lib/todoRepository.ts) for data access boundary
- Standardized API response envelope (src/lib/apiResponse.ts) for consistent success/error responses
- Created foundational smoke tests to verify toolchain wiring

**Files Created:**
- prisma/schema.prisma - Todo model with MVP fields only
- src/lib/prisma.ts - Singleton Prisma client
- src/lib/todoRepository.ts - Data access repository
- src/lib/apiResponse.ts - Standardized response envelope
- vitest.config.ts - Test runner configuration
- tests/setup.ts - Test environment setup
- tests/toolchain.test.ts - Smoke tests for toolchain
- tests/unit/apiResponse.test.ts - Response envelope tests
- .env.local, .env.example - Environment configuration
- Updated package.json with all required dependencies and scripts

### File List

- `_bmad-output/implementation-artifacts/1-1-initialize-the-todo-application-foundation.md`