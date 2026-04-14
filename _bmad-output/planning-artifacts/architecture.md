---
stepsCompleted:
  - 1
  - 2
  - 3
  - 4
  - 5
  - 6
  - 7
  - 8
inputDocuments:
  - /Users/asenese/Projects/bmad-mano/todo-sdd-bmad/_bmad-output/planning-artifacts/prd.md
workflowType: 'architecture'
project_name: 'todo-sdd-bmad'
user_name: 'AS'
date: '2026-04-10'
lastStep: 8
status: 'complete'
completedAt: '2026-04-10'
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**Functional Requirements:**
The product requires a focused set of capabilities centered on single-user todo management: create, list, complete, and delete operations, with clear user-visible state transitions and graceful handling of empty, loading, and error conditions. Beyond end-user CRUD, the requirements also establish documentation, traceability, and local run support as architectural responsibilities because the product must function as a BMAD demonstration artifact for reviewers and future developers.

**Non-Functional Requirements:**
The architecture must prioritize reliability, accessibility, testability, and reproducible local execution. The system must support meaningful automated test coverage, end-to-end verification of core journeys, and an execution path that reviewers and developers can run consistently. Security requirements are lightweight but real: input validation, rejection of invalid operations, and controlled error exposure are expected.

**Scale & Complexity:**
This is a low-to-medium complexity project. The functional domain is small, but the quality expectations increase architectural rigor because the solution must be easy to understand, easy to test, and credible as a reviewed artifact.

- Primary domain: full-stack web application
- Complexity level: low to medium
- Estimated architectural components: 5 to 7 core components

### Technical Constraints & Dependencies

The architecture must support a browser-based user interface and a backend application layer with persistent storage. It must remain simple enough for a single builder and for downstream AI agents to implement consistently. The MVP explicitly excludes real-time synchronization, multi-user concerns, advanced task attributes, and SEO-specific behavior. The local execution model must be documented and reproducible, and the architecture should not create unnecessary operational complexity for the MVP.

### Cross-Cutting Concerns Identified

- Input validation and error handling across all todo operations
- Accessibility support in user-facing interactions
- Consistent user-visible state handling for success, loading, empty, and error conditions
- Testability across unit, integration, and end-to-end layers
- Requirement-to-implementation traceability for reviewer confidence
- Reproducible local startup and execution workflow

## Starter Template Evaluation

### Primary Technology Domain

Integrated full-stack web application based on project requirements analysis and technical preferences:
- TypeScript
- React via Next.js
- integrated application model
- Prisma ORM with SQLite
- Vitest for unit and component testing
- Tailwind CSS
- Docker-first local workflow
- no cloud provider preference

### Starter Options Considered

**Option 1: Official Next.js starter**
- Current official path uses `create-next-app`
- Current docs show Next.js 16.2.3
- Default setup includes TypeScript, Tailwind CSS, ESLint, App Router, and Turbopack
- Best fit because the selected stack is explicitly centered on Next.js

**Option 2: Next.js Vitest example**
- Current Next.js docs provide a `with-vitest` example
- Useful as reference for test setup
- Rejected as the primary starter because Tailwind and Prisma/SQLite still need to be layered in, and the official starter is a cleaner base for this project

**Option 3: Create T3 App**
- Supports integrated TypeScript, React, and ORM workflows
- Rejected because the project now has a specific framework and testing stack preference that does not need the additional T3 conventions

### Selected Starter: Official Next.js Starter

**Rationale for Selection:**
The official Next.js starter is the best fit because it directly matches the selected stack: Next.js, TypeScript, React, and Tailwind CSS. It provides the correct application foundation without introducing additional conventions that are not required. Prisma with SQLite and Vitest are both officially supported additions that can be layered on immediately after project creation. This keeps the architecture simple, explicit, and easy for AI agents and reviewers to follow.

**Initialization Command:**

```bash
pnpm create next-app@latest todo-sdd-bmad
```

**Recommended interactive selections:**
- Use TypeScript: Yes
- Use ESLint: Yes
- Use Tailwind CSS: Yes
- Use App Router: Yes
- Use src/ directory: Yes
- Customize import alias: No
- Use React Compiler: No
- Include AGENTS.md: Yes

**Immediate Post-Starter Additions:**

**Prisma + SQLite:**
- Add Prisma ORM with SQLite as the persistence layer
- Initialize Prisma with a SQLite datasource
- Keep schema and generated client under standard project locations

**Vitest:**
- Add Vitest using the current Next.js-supported setup
- Use React Testing Library and jsdom
- Treat Vitest as the unit/component testing layer, with Playwright remaining the E2E layer
- Note: current Next.js docs say Vitest does not support async Server Components well, so E2E coverage remains important for those flows

**Architectural Decisions Provided by Starter:**

**Language & Runtime:**
- TypeScript-first Next.js application
- React with App Router
- Integrated frontend and backend route-handler model

**Styling Solution:**
- Tailwind CSS included from the start
- Suitable for responsive UI implementation with low styling overhead

**Build Tooling:**
- Next.js integrated build pipeline
- Turbopack-based development workflow by default
- Standard Next.js production build path

**Testing Framework:**
- Vitest added immediately after starter setup for unit and component tests
- Playwright remains the end-to-end testing layer defined by the PRD

**Code Organization:**
- App Router structure under `src/app`
- Route handlers for backend endpoints when appropriate
- Prisma layer added as the main persistence boundary
- Clear separation between UI, server logic, and data access should be preserved explicitly in project structure

**Development Experience:**
- TypeScript and ESLint configured from the start
- Tailwind integrated from the start
- Prisma and Vitest added in a controlled way rather than inherited through a larger meta-starter
- Good fit for Docker-first local development with containerization added as an implementation story

**Note:** Project initialization with the Next.js starter should be the first implementation story, followed immediately by Prisma/SQLite setup and Vitest setup.

## Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (Block Implementation):**
- Use Prisma ORM 7.7.0 with SQLite as the only persistence layer for MVP
- Use Zod 4.3.6 for runtime validation at all external input boundaries
- Expose a small REST-style API through Next.js 16.2.3 Route Handlers for todo CRUD operations
- Keep the application unauthenticated in MVP because the PRD defines a single-user learning app and does not require accounts or access control
- Use React local state plus Server/Client Component boundaries instead of adding a global state library

**Important Decisions (Shape Architecture):**
- Use a thin data-access layer around Prisma so UI and route handlers do not query the ORM directly
- Standardize API errors into a consistent JSON envelope
- Use SWR for client-side todo API reads and mutations with explicit revalidation after writes
- Use Docker for local execution and GitHub Actions for lint, unit/component tests, and build verification

**Deferred Decisions (Post-MVP):**
- Authentication and authorization
- Rate limiting
- Background jobs
- External monitoring platform
- Distributed caching
- Multi-user tenancy
- Cloud-specific deployment optimization

### Data Architecture

**Database Choice**
- SQLite via Prisma ORM 7.7.0
- Rationale: already aligned with project constraints, simple local setup, low operational overhead, and appropriate for a single-user todo app

**Data Modeling Approach**
- Start with a single primary `Todo` model
- Recommended MVP fields:
  - `id`
  - `title`
  - `completed`
  - `createdAt`
  - `updatedAt`
- Optional post-MVP fields to defer unless scope changes later:
  - `description` nullable
  - `dueDate` nullable
  - `displayOrder` nullable
- Use hard deletes in MVP instead of soft deletes
- Rationale: keeps CRUD logic simple and matches the current MVP scope and UX direction

**Data Validation Strategy**
- Use Zod 4.3.6 schemas for:
  - create todo input
  - update todo input
  - query/filter parameters where applicable
- Validation happens at route-handler boundaries and any server action boundary if introduced later
- Prisma schema remains the persistence contract; Zod remains the input contract
- Rationale: clean separation between transport validation and database constraints

**Migration Approach**
- Use Prisma Migrate with checked-in migration files
- Create one migration per intentional schema change
- Use `prisma migrate dev` locally and keep migrations reviewable in source control
- Rationale: explicit, deterministic schema evolution is easier for reviewers and future agent work

**Caching Strategy**
- Use SWR as the frontend data-fetching layer for stale-while-revalidate behavior
- Keep SQLite as the source of truth for all todo reads and writes
- Revalidate `/api/todos` after create, update, and delete operations to keep UI state coherent
- Rationale: SWR reduces boilerplate state handling while preserving predictable server-authoritative data

### Authentication & Security

**Authentication Method**
- No authentication in MVP
- Rationale: the PRD scope is single-user and the product goal is demonstrating BMAD workflow, not identity management

**Authorization Pattern**
- None in MVP
- If auth is added later, authorization should be resource-based and enforced server-side

**Security Middleware**
- No global auth middleware
- Use framework defaults plus server-side validation and safe error handling
- Rationale: middleware would add surface area without product value yet

**Data Encryption Approach**
- No application-level field encryption in MVP
- Secrets remain environment-based
- SQLite file is protected by local filesystem and container boundaries
- Rationale: proportionate to a local-first learning app

**API Security Strategy**
- Same-origin usage only in MVP
- Validate all request bodies with Zod
- Never trust client-provided IDs or booleans without validation
- Return sanitized errors without stack traces
- Rationale: keeps the API safe enough for current scope without inventing enterprise controls

### API & Communication Patterns

**API Design Pattern**
- REST-style Route Handlers in Next.js 16.2.3
- Proposed endpoints:
  - `GET /api/todos`
  - `POST /api/todos`
  - `GET /api/todos/:id`
  - `PUT /api/todos/:id`
  - `DELETE /api/todos/:id`
- Rationale: explicit, testable, reviewer-friendly, and aligned with the PRD’s API requirement

**API Documentation Approach**
- Keep API contracts documented in architecture and later implementation docs
- No OpenAPI generation in MVP
- Rationale: enough structure for a small project without extra tooling

**Error Handling Standard**
- Standard JSON error envelope:
  - `code`
  - `message`
  - `details` optional
- Map validation failures to 400-level responses
- Map missing resources to 404
- Use 500 only for unexpected failures
- Rationale: predictable client behavior and easier testing

**Rate Limiting Strategy**
- Defer for post-MVP
- Rationale: no public multi-user traffic model exists yet

**Communication Between Services**
- Single integrated app, no service-to-service communication
- Use internal modules:
  - route handlers
  - validation layer
  - repository/data-access layer
- Rationale: preserve modularity without pretending this is a distributed system

### Frontend Architecture

**State Management Approach**
- No global state library
- Use:
  - Server Components for initial data loading
  - Client Components for interactions
  - a shared `useFetch` hook (backed by SWR `useSWR`) for client-side reads and refetch/revalidation behavior
  - a shared `useMutation` hook (backed by SWR `useSWRMutation`) for client-side create, update, and delete requests
  - local React state for form and transient UI state
  - URL search params for filter/sort state if needed
- Rationale: smallest workable solution and best fit for Next.js App Router

**Component Architecture**
- Feature-oriented UI around the todo domain
- Separate:
  - presentational components
  - form/interactivity components
  - server data-loading boundaries
- Rationale: keeps the codebase navigable for both humans and agents

**Routing Strategy**
- App Router pages for UI routes
- Route Handlers under `src/app/api` for programmatic CRUD access
- Rationale: clean separation between UI navigation and API responsibilities

**Performance Optimization**
- Prefer server rendering for initial page data
- Standardize client-side API behavior behind `useFetch` for reads and `useMutation` for writes instead of ad hoc `useEffect` + `fetch` state wiring in each component
- Use optimistic UI only where it stays simple and testable
- Avoid premature memoization and client-side state duplication
- Rationale: correctness and clarity matter more than micro-optimizations here

**Bundle Optimization**
- Rely on Next.js defaults initially
- Keep client components small and intentional
- Avoid adding large UI/state libraries unless a specific need appears
- Rationale: the best bundle optimization in this project is avoiding unnecessary dependencies

### Infrastructure & Deployment

**Hosting Strategy**
- Docker-first local execution in MVP
- Start with a single application container
- Persist SQLite through a mounted volume or bind mount in local Docker workflows
- Rationale: matches the PRD and supports reproducible demos

**CI/CD Pipeline Approach**
- Use GitHub Actions for:
  - install
  - lint
  - typecheck
  - Vitest
  - Next.js build
- Add Playwright later when end-to-end tests are introduced
- Rationale: this gives a strong minimum quality gate without overbuilding delivery infrastructure

**Environment Configuration**
- Use `.env.local` for local development
- Use dedicated test env values where needed
- Keep `DATABASE_URL` environment-driven even with SQLite
- Rationale: consistent config patterns now prevent rewrites later

**Monitoring and Logging**
- Structured application logs to stdout/stderr
- No external observability platform in MVP
- Rationale: enough for local development and demo review

**Scaling Strategy**
- Explicitly defer
- Current architecture optimizes for simplicity, traceability, and local reproducibility rather than horizontal scale

### Decision Impact Analysis

**Implementation Sequence:**
1. Initialize Next.js project
2. Add Prisma and define the initial `Todo` schema
3. Create and apply the first migration
4. Add Zod validation schemas
5. Implement Prisma data-access layer
6. Implement REST-style route handlers
7. Build the todo UI on top of those contracts
8. Add Vitest coverage for validation, repository logic, and route behavior
9. Add Docker packaging and local run workflow
10. Add Playwright coverage for end-to-end CRUD flows

**Cross-Component Dependencies:**
- Zod schemas define what route handlers accept
- Route handlers depend on the repository/data-access layer rather than raw Prisma calls
- Frontend interactions depend on stable API contracts and standardized error responses
- Docker setup depends on stable environment variable conventions and SQLite file placement
- Test strategy depends on keeping validation, repository logic, and route logic separated

## Implementation Patterns & Consistency Rules

### Pattern Categories Defined

**Critical Conflict Points Identified:**
8 areas where AI agents could make different choices and create integration friction:
- database naming
- API route naming
- code/file naming
- feature and test organization
- validation placement
- API response/error shapes
- loading/error state handling
- data-access boundaries

### Naming Patterns

**Database Naming Conventions:**
- Prisma model names use PascalCase singular names:
  - `Todo`
- Prisma model fields use camelCase:
  - `createdAt`, `dueDate`, `displayOrder`
- Database column naming follows Prisma defaults unless a later migration requires explicit mapping
- Foreign keys use `{entity}Id`:
  - `todoId`, `userId`
- Enum names use PascalCase; enum values use SCREAMING_SNAKE_CASE only if enums are introduced later
- Migration names use short kebab-style intent labels:
  - `init`
  - `add-due-date`

**API Naming Conventions:**
- Route paths use lowercase plural resource names:
  - `/api/todos`
  - `/api/todos/[id]`
- Dynamic route segments use Next.js folder conventions:
  - `[id]`
- Query parameters use camelCase:
  - `sortBy`, `showCompleted`
- JSON request/response fields use camelCase
- Custom headers should be avoided in MVP unless there is a clear requirement

**Code Naming Conventions:**
- React components use PascalCase:
  - `TodoList`, `TodoForm`, `TodoItem`
- Component filenames use PascalCase:
  - `TodoList.tsx`
- Utility, validation, and repository files use kebab-case:
  - `todo-schema.ts`
  - `todo-repository.ts`
  - `api-error.ts`
- Functions and variables use camelCase:
  - `createTodo`, `updateTodo`, `todoId`
- Constants use SCREAMING_SNAKE_CASE only for true constants:
  - `MAX_TITLE_LENGTH`

### Structure Patterns

**Project Organization:**
- Organize by feature first, then by role inside the feature when needed
- Keep the todo domain as the primary vertical slice
- Suggested structure direction:
  - `src/app` for routes and pages
  - `src/features/todos` for UI, schemas, and domain-specific helpers
  - `src/lib` for shared infrastructure
  - `src/lib/db` for Prisma client setup
  - `src/lib/errors` for shared error helpers
- Route handlers must not contain raw Prisma queries if a repository layer exists for that domain
- Shared utilities belong in `src/lib`, not inside route directories

**File Structure Patterns:**
- Tests are co-located where practical:
  - `todo-schema.test.ts`
  - `todo-repository.test.ts`
- End-to-end tests live in a top-level e2e location when introduced:
  - `tests/e2e`
- Prisma schema and migrations remain under `prisma/`
- Docker-related files stay at repo root
- Project-level documentation artifacts remain under `_bmad-output` and `docs`, not mixed into source folders

### Format Patterns

**API Response Formats:**
- Success responses:
  - collection reads return `{ data: [...] }`
  - single-item reads return `{ data: {...} }`
  - mutation responses return `{ data: {...} }`
- Error responses return:
  - `{ error: { code, message, details? } }`
- Do not mix direct object responses and wrapped responses across endpoints
- Validation errors use a stable application code:
  - `VALIDATION_ERROR`
- Missing-resource errors use:
  - `NOT_FOUND`

**Data Exchange Formats:**
- Dates in JSON use ISO 8601 strings
- Booleans remain `true` and `false`, never `0` and `1`
- Missing optional values use `null` only when semantically present-but-empty; otherwise omit fields when appropriate
- Single-resource responses remain objects, not single-item arrays
- IDs remain strings or numbers consistently based on the final Prisma model choice; agents must not mix both in contracts

### Communication Patterns

**Event System Patterns:**
- No formal event bus in MVP
- If internal action labels are needed, use verb-first camelCase names:
  - `createTodo`
  - `toggleTodoCompletion`
- No custom event architecture should be introduced without an explicit architectural change

**State Management Patterns:**
- Server state comes from server-rendered reads or explicit fetch calls, not duplicated across multiple client stores
- Client-side read orchestration should use a shared `useFetch` hook rather than bespoke loading/error/data wiring in each component
- Client-side write orchestration should use a shared `useMutation` hook rather than per-component POST/PUT/DELETE fetch wiring
- The `useFetch` hook should expose `data`, `loading`, `refetching`, `error`, and `refetch`, and support optional deferred execution via `immediate = false`
- The `useMutation` hook should expose `data`, `loading`, `error`, and `execute(body)` for mutation requests
- Use `useFetch.refetch()` after successful mutations when the UI must reconcile against server truth
- UI-only state stays local to client components
- Form state stays inside the form component or a feature-local hook
- Avoid introducing Redux, Zustand, or context-based global state for todo CRUD in MVP
- If optimistic updates are used, they must reconcile with server truth immediately after mutation

### Process Patterns

**Error Handling Patterns:**
- Validate request input before invoking repository logic
- Route handlers convert domain and validation failures into standardized HTTP responses
- Repository layer throws typed or clearly classifiable errors, not UI-facing messages
- User-facing error copy must be concise and actionable
- Internal logs may be more detailed than API responses, but sensitive data must not be logged

**Loading State Patterns:**
- Use explicit loading states for all user-triggered mutations
- For data reads owned by client components, loading and retry behavior should come from the shared `useFetch` hook instead of one-off boolean flags
- For create/update/delete actions, loading and error behavior should come from the shared `useMutation` hook instead of custom request state wiring
- Loading labels should describe the action:
  - `Creating todo...`
  - `Saving changes...`
  - `Deleting todo...`
- Empty states are distinct from loading states and error states
- Disable duplicate submissions during in-flight mutations
- Prefer component-local loading indicators over a global loading system in MVP

### Enforcement Guidelines

**All AI Agents MUST:**
- Use camelCase for TypeScript identifiers and JSON fields
- Use PascalCase for React components and Prisma model names
- Use the standardized API response and error envelopes
- Keep runtime validation at the input boundary with Zod
- Keep database access behind a consistent Prisma client and repository boundary
- Reuse the shared `useFetch` + `useMutation` hook patterns for client-side API interaction unless the flow is fully server-rendered and needs no client fetch lifecycle
- Keep tests co-located except for end-to-end coverage
- Avoid introducing new state-management or API abstractions without updating architecture
- Preserve feature-oriented organization for todo-related code

**Pattern Enforcement:**
- Verify patterns during each implementation story review
- Treat deviations as architecture drift, not harmless style differences
- Update this architecture document before adopting any intentional pattern change
- If an agent must break a pattern, it should document the reason in the story or implementation notes

### Pattern Examples

**Good Examples:**
- `src/features/todos/components/TodoList.tsx`
- `src/hooks/useFetch.ts`
- `src/hooks/useMutation.ts`
- `src/features/todos/lib/todo-schema.ts`
- `src/features/todos/lib/todo-repository.ts`
- `src/app/api/todos/route.ts`
- `src/app/api/todos/[id]/route.ts`
- Success response:
  - `{ "data": { "id": 1, "title": "Buy milk", "completed": false } }`
- Error response:
  - `{ "error": { "code": "VALIDATION_ERROR", "message": "Title is required" } }`

**Anti-Patterns:**
- Mixing `snake_case` and `camelCase` in API payloads
- Naming component files `todo-list.tsx` while component exports are `TodoList`
- Putting raw Prisma queries directly in route handlers and also in UI server components
- Returning raw arrays from one endpoint and wrapped `{ data }` payloads from another
- Adding a global client store for simple todo CRUD without a documented reason
- Using multiple date formats across API and UI code

## Project Structure & Boundaries

### Complete Project Directory Structure

```text
todo-sdd-bmad/
├── .env.example
├── .env.local
├── .gitignore
├── README.md
├── docker-compose.yml
├── Dockerfile
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
├── next.config.ts
├── eslint.config.mjs
├── postcss.config.mjs
├── vitest.config.ts
├── vitest.setup.ts
├── playwright.config.ts
├── components.json
├── .github/
│   └── workflows/
│       └── ci.yml
├── docs/
│   ├── PRD.md
│   └── personal-log.txt
├── public/
│   └── icons/
│       └── placeholder.svg
├── prisma/
│   ├── schema.prisma
│   ├── prisma.config.ts
│   ├── migrations/
│   │   └── .gitkeep
│   └── seed.ts
├── src/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── error.tsx
│   │   ├── loading.tsx
│   │   └── api/
│   │       └── todos/
│   │           ├── route.ts
│   │           └── [id]/
│   │               └── route.ts
│   ├── features/
│   │   └── todos/
│   │       ├── components/
│   │       │   ├── TodoList.tsx
│   │       │   ├── TodoListItem.tsx
│   │       │   ├── TodoForm.tsx
│   │       │   ├── TodoFilters.tsx
│   │       │   ├── TodoEmptyState.tsx
│   │       │   └── TodoErrorState.tsx
│   │       ├── lib/
│   │       │   ├── todo-schema.ts
│   │       │   ├── todo-mappers.ts
│   │       │   ├── todo-repository.ts
│   │       │   ├── todo-queries.ts
│   │       │   └── todo-service.ts
│   │       ├── hooks/
│   │       │   ├── use-todo-form.ts
│   │       │   └── use-todo-filters.ts
│   │       ├── types/
│   │       │   └── todo.ts
│   │       └── lib/
│   │           ├── todo-schema.test.ts
│   │           └── todo-repository.test.ts
│   ├── lib/
│   │   ├── db/
│   │   │   ├── prisma.ts
│   │   │   └── prisma-test-utils.ts
│   │   ├── api/
│   │   │   ├── api-error.ts
│   │   │   ├── api-response.ts
│   │   │   └── route-handler.ts
│   │   ├── env/
│   │   │   ├── client-env.ts
│   │   │   └── server-env.ts
│   │   ├── errors/
│   │   │   ├── app-error.ts
│   │   │   ├── not-found-error.ts
│   │   │   └── validation-error.ts
│   │   ├── utils/
│   │   │   ├── date.ts
│   │   │   ├── format.ts
│   │   │   └── cn.ts
│   │   └── testing/
│   │       ├── factories.ts
│   │       ├── render.tsx
│   │       └── test-env.ts
│   └── middleware.ts
├── tests/
│   └── e2e/
│       ├── todo-crud.spec.ts
│       ├── todo-validation.spec.ts
│       └── fixtures/
│           └── todo-fixtures.ts
├── _bmad/
├── _bmad-output/
│   ├── planning-artifacts/
│   │   ├── prd.md
│   │   ├── prd-validation-report.md
│   │   └── architecture.md
│   └── implementation-artifacts/
└── generated/
    └── prisma/
```

### Architectural Boundaries

**API Boundaries:**
- Public application API surface is limited to:
  - `GET /api/todos`
  - `POST /api/todos`
  - `GET /api/todos/[id]`
  - `PUT /api/todos/[id]`
  - `DELETE /api/todos/[id]`
- Route handlers are responsible for:
  - request parsing
  - Zod validation
  - mapping domain errors to HTTP responses
- Route handlers must call feature or shared server logic, not embed raw persistence logic repeatedly

**Component Boundaries:**
- `src/app` owns routing, page composition, and route handlers
- `src/features/todos/components` owns todo-specific UI
- Feature hooks stay feature-local unless they become truly shared
- Shared UI/infrastructure helpers belong in `src/lib`, not in feature folders

**Service Boundaries:**
- `todo-repository.ts` owns Prisma access for todos
- `todo-service.ts` owns domain orchestration when operations become more than simple CRUD
- `api-response.ts` and `api-error.ts` own transport formatting consistency
- Shared error classes in `src/lib/errors` provide cross-layer error semantics

**Data Boundaries:**
- Prisma schema is the source of truth for persisted shape
- Zod schemas are the source of truth for request validation
- Mappers convert between Prisma records and API/UI contracts if separation becomes necessary
- No caching boundary is introduced in MVP

### Requirements to Structure Mapping

**Feature Mapping:**
- Todo creation:
  - `src/features/todos/components/TodoForm.tsx`
  - `src/features/todos/lib/todo-schema.ts`
  - `src/features/todos/lib/todo-service.ts`
  - `src/app/api/todos/route.ts`
- Todo listing and status display:
  - `src/features/todos/components/TodoList.tsx`
  - `src/features/todos/components/TodoListItem.tsx`
  - `src/features/todos/lib/todo-queries.ts`
  - `src/app/page.tsx`
- Todo completion toggle and update:
  - `src/features/todos/components/TodoListItem.tsx`
  - `src/features/todos/lib/todo-service.ts`
  - `src/app/api/todos/[id]/route.ts`
- Todo deletion:
  - `src/features/todos/components/TodoListItem.tsx`
  - `src/app/api/todos/[id]/route.ts`
- Filtering and empty/error states:
  - `src/features/todos/components/TodoFilters.tsx`
  - `src/features/todos/components/TodoEmptyState.tsx`
  - `src/features/todos/components/TodoErrorState.tsx`
  - `src/features/todos/hooks/use-todo-filters.ts`

**Cross-Cutting Concerns:**
- Validation:
  - `src/features/todos/lib/todo-schema.ts`
  - `src/lib/errors/validation-error.ts`
- Standard API responses:
  - `src/lib/api/api-response.ts`
  - `src/lib/api/api-error.ts`
- Persistence:
  - `src/lib/db/prisma.ts`
  - `src/features/todos/lib/todo-repository.ts`
  - `prisma/schema.prisma`
- Environment management:
  - `src/lib/env/server-env.ts`
  - `src/lib/env/client-env.ts`
  - `.env.example`
- Testing:
  - co-located Vitest tests for feature logic
  - `tests/e2e` for Playwright user flows

### Integration Points

**Internal Communication:**
- Page and client components interact with route handlers through fetch-based API calls or server-side data loading
- Client components that own API lifecycle behavior should use shared hooks: `useFetch` for reads and `useMutation` for writes
- Route handlers delegate to feature/domain logic
- Feature/domain logic delegates to repository layer
- Repository layer is the only layer that talks to Prisma directly

**External Integrations:**
- Prisma + SQLite for persistence
- Docker for local containerized execution
- GitHub Actions for CI validation
- Playwright for E2E automation
- No auth provider or third-party API integration in MVP

**Data Flow:**
- User action in client component
- local form/filter state update
- shared `useMutation.execute(body)` call for write actions or `useFetch.refetch()` for manual read refresh
- shared hook (`useFetch` or `useMutation`) invokes request function and manages client API lifecycle
- request sent to route handler
- request validated with Zod
- service/repository executes persistence
- standardized API response returned
- hook result/error state updates and the UI refreshes from server truth (including post-mutation revalidation)

### File Organization Patterns

**Configuration Files:**
- Root-level tool config for Next.js, Vitest, Playwright, ESLint, PostCSS, Docker
- Environment examples at root
- Prisma config isolated under `prisma/`

**Source Organization:**
- Route and page entry points in `src/app`
- Domain logic grouped under `src/features/todos`
- Shared technical infrastructure under `src/lib`

**Test Organization:**
- Unit/integration tests co-located with feature logic when practical
- Shared test helpers under `src/lib/testing`
- Browser-level tests under `tests/e2e`

**Asset Organization:**
- Static public assets under `public/`
- No feature-specific assets should be scattered across source folders unless tightly coupled and justified

### Development Workflow Integration

**Development Server Structure:**
- Next.js dev server runs the full app
- SQLite database remains local and file-backed
- Prisma migrations and client generation support local iterative development

**Build Process Structure:**
- Next.js build consumes `src/app` and feature modules
- Prisma generation must happen before runtime usage where required
- Vitest and Playwright operate against the same stable project structure

**Deployment Structure:**
- Dockerfile packages the integrated Next.js app
- `docker-compose.yml` supports local reproducible execution
- SQLite persistence is supported through mounted storage in local container workflows

## Architecture Validation Results

### Coherence Validation ✅

**Decision Compatibility:**
The architecture is coherent across the selected stack and versions. Next.js 16.2.3, Prisma 7.7.0, SQLite, Zod 4.3.6, Vitest, Tailwind CSS, Docker-first local execution, and Playwright-based E2E testing form a compatible and conventional implementation path for this project. No contradictory technology decisions remain in the architecture.

**Pattern Consistency:**
The implementation patterns support the architectural decisions well. Naming conventions, response envelopes, validation boundaries, repository boundaries, and feature-oriented structure are mutually reinforcing. The consistency rules are specific enough to reduce agent drift without over-constraining implementation details.

**Structure Alignment:**
The project structure supports the architectural decisions and preserves the intended boundaries. `src/app` owns routing and API entry points, `src/features/todos` owns the domain slice, `src/lib` owns shared infrastructure, and `prisma/` owns schema and migrations. This aligns with the full-stack Next.js decision and the repository-based data access model.

### Requirements Coverage Validation ✅

**Epic/Feature Coverage:**
The architecture fully supports the current todo-app feature set:
- create todo
- list todos
- update todo state
- delete todo
- filter and display task state
- validate user input
- run local-first development through Docker
- support unit/component and E2E testing

**Functional Requirements Coverage:**
All major functional requirement areas have architectural support:
- CRUD operations are supported by Route Handlers plus repository/service layers
- Responsive UI requirements are supported by Next.js App Router and Tailwind CSS
- Persistence is supported by Prisma with SQLite
- API requirements are supported by REST-style endpoints
- Validation requirements are supported by Zod at input boundaries
- Testing requirements are supported by Vitest and Playwright

**Non-Functional Requirements Coverage:**
The architecture addresses the relevant NFR categories for the MVP:
- maintainability through clear boundaries and consistent patterns
- reliability through validation, standardized errors, and testing layers
- reproducibility through Docker-first local execution
- performance through a simple integrated architecture without unnecessary complexity
- security at MVP scope through same-origin usage, boundary validation, and sanitized error handling

### Implementation Readiness Validation ✅

**Decision Completeness:**
Critical implementation decisions are documented with sufficient specificity for AI agents to proceed consistently. Core stack choices, data strategy, API shape, validation approach, project organization, and deployment baseline are all defined.

**Structure Completeness:**
The project structure is concrete rather than generic. Files, directories, feature locations, test locations, configuration boundaries, and infrastructure concerns are all mapped explicitly enough to guide implementation.

**Pattern Completeness:**
The main agent conflict points are addressed:
- naming
- validation placement
- response/error format
- repository boundaries
- test placement
- state handling
- file organization

### Gap Analysis Results

**Critical Gaps:**
- None identified in the architecture itself

**Important Gaps:**
- The PRD still contains measurability weaknesses from earlier validation, which may make acceptance less precise for some future stories
- The architecture defers authentication, rate limiting, and observability intentionally; this is acceptable for MVP but should remain visible as deferred scope

**Nice-to-Have Gaps:**
- A future implementation guide could include canonical code snippets for:
  - route handler shape
  - repository pattern
  - Zod validation usage
  - API error mapping
- A future testing guide could define exact test scope by layer

### Validation Issues Addressed

No blocking architectural issues were found during validation.

Observed non-blocking considerations:
- PRD measurability remains weaker than ideal, but the architecture still supports implementation
- Async Server Component testing remains a known limitation for Vitest, and this is already mitigated by keeping Playwright as the E2E layer

### Architecture Completeness Checklist

**✅ Requirements Analysis**
- [x] Project context thoroughly analyzed
- [x] Scale and complexity assessed
- [x] Technical constraints identified
- [x] Cross-cutting concerns mapped

**✅ Architectural Decisions**
- [x] Critical decisions documented with versions
- [x] Technology stack fully specified
- [x] Integration patterns defined
- [x] Performance considerations addressed

**✅ Implementation Patterns**
- [x] Naming conventions established
- [x] Structure patterns defined
- [x] Communication patterns specified
- [x] Process patterns documented

**✅ Project Structure**
- [x] Complete directory structure defined
- [x] Component boundaries established
- [x] Integration points mapped
- [x] Requirements to structure mapping complete

### Architecture Readiness Assessment

**Overall Status:** READY FOR IMPLEMENTATION

**Confidence Level:** High

**Key Strengths:**
- Simple, coherent full-stack architecture
- Clear repository and validation boundaries
- Good fit between product scope and technical choices
- Strong consistency rules for multi-agent implementation
- Concrete structure that reduces ambiguity during development

**Areas for Future Enhancement:**
- Tighten PRD measurability for cleaner acceptance criteria
- Add auth and authorization only if scope expands
- Add stronger observability and rate limiting if the app moves beyond local/demo use
- Expand architectural guidance with implementation examples if multiple agents begin parallel work

### Implementation Handoff

**AI Agent Guidelines:**
- Follow all architectural decisions exactly as documented
- Use implementation patterns consistently across all components
- Respect project structure and boundaries
- Refer to this document for all architectural questions

**First Implementation Priority:**
Initialize the project with the official Next.js starter, then immediately add Prisma with SQLite, Zod-based validation boundaries, and Vitest configuration before building the todo feature slice.