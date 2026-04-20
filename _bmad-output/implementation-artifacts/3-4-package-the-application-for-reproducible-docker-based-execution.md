# Story 3.4: Package the Application for Reproducible Docker-Based Execution

Status: review

## Story

As a developer or operator,
I want the product to run through a documented Docker workflow,
So that the full stack can be started and verified consistently in local environments.

## Acceptance Criteria

1. **Given** the application and local workflow already function outside containers
   **When** Docker packaging is implemented
   **Then** the project includes the required Dockerfile and docker-compose configuration to run the application stack reproducibly

2. **Given** the architecture requires Docker-first local execution and persistent SQLite handling
   **When** the compose workflow is started
   **Then** the application uses the expected environment configuration and supports persistent local data behavior appropriate to the MVP

3. **Given** the product must be operable by others
   **When** a developer or operator follows the documented container workflow
   **Then** they can start the application successfully through the documented command path and verify that the stack is running

4. **Given** containerized execution problems may occur
   **When** the stack does not start or one service fails
   **Then** logs or runtime output are available in a way that supports diagnosis of local execution issues

5. **Given** the PRD expects a credible delivery artifact
   **When** the containerized workflow is completed
   **Then** the project demonstrates a reproducible local deployment path aligned with the planned stack and environment strategy

6. **Given** this story completes Epic 3
   **When** it is finished
   **Then** the application is locally runnable, testable, browser-validated, and reproducibly executable through the documented Docker workflow

## Tasks / Subtasks

### Task 1: Prepare the Next.js app for container runtime
- [x] Configure Next.js build output for a production-friendly container runtime (AC: 1, 5)
- [x] Add a multi-stage Dockerfile for install, build, and runtime phases (AC: 1, 5)
- [x] Ensure Prisma client generation and SQLite database path work inside the container filesystem (AC: 1, 2)

### Task 2: Add compose-based orchestration and persistence
- [x] Add docker-compose.yml for reproducible local startup (AC: 1, 2, 3)
- [x] Configure environment values for container execution without depending on host-local `.env.local` (AC: 2, 3)
- [x] Persist SQLite data across restarts with a named volume mounted to the Prisma database location (AC: 2)
- [x] Expose application logs and add a startup verification path or health check command (AC: 3, 4)

### Task 3: Document and verify the workflow
- [x] Document build, start, stop, and log inspection commands in README (AC: 3, 4, 5)
- [x] Add a short verification sequence for confirming the app is reachable after `docker compose up` (AC: 3, 5)
- [x] Validate the container workflow locally if Docker is available in the environment (AC: 1-6)

## Dev Notes: Developer Guidance

- The architecture keeps SQLite as the only persistence layer. Do not introduce a separate database server container.
- Use a multi-stage image and prefer the Next.js Docker guidance for `output: "standalone"`.
- `NEXT_PUBLIC_*` values are frozen at build time in Next.js. Avoid baking in a host-specific API URL for Docker.
- The app already supports relative API requests when `NEXT_PUBLIC_API_URL` is unset; preserve that behavior for container builds.
- Persist the SQLite file from `prisma/dev.db` via Docker volume mount so data survives container restarts.
- Reuse existing npm scripts (`build`, `start`, `prisma:generate`) where practical.
- Keep the Docker workflow production-oriented; local non-Docker development remains supported via `pnpm dev` per Next.js guidance.

## Dev Agent Record

### Completion Notes

- Story 3-4 implementation completed on 2026-04-17.
- Added a multi-stage Dockerfile using Next.js standalone output, Prisma client generation, and a runtime entrypoint that applies Prisma migrations before startup.
- Added docker-compose.yml with app service orchestration, named SQLite volume persistence, container port mapping, and a health check against /api/todos.
- Added .env.docker so container execution does not depend on host-local .env.local values and avoids baking a host-specific NEXT_PUBLIC API URL into the image.
- Added .dockerignore to keep local build artifacts, local env files, and BMAD artifacts out of the Docker build context.
- Updated README with Docker prerequisites, compose commands, log inspection, shutdown commands, and a curl-based verification sequence.
- Updated eslint ignores for generated coverage and Playwright output directories.
- Validation results:
  - npm run build: passed
  - npm run lint: passed
  - npm test -- --run: 130/130 tests passed
  - docker compose up -d: passed (container started)
  - docker compose ps: passed (service healthy on port 3000)
  - curl GET /api/todos: passed (HTTP 200)
  - curl POST /api/todos: passed (task created)
  - docker compose restart app + curl GET /api/todos: passed (data persisted across restart)
  - docker compose logs --tail=100 app: passed (no runtime errors; only npm update notice)
  - docker compose down: passed

### Debug Log

- 2026-04-17: Story file created from Epic 3 sprint plan, epics, architecture guidance, and Story 3-3 continuity context.
- 2026-04-17: Added Next.js standalone output, Dockerfile, compose workflow, Docker env file, and container entrypoint.
- 2026-04-17: Updated README with Docker usage and verification guidance.
- 2026-04-17: Corrected Dockerfile to ensure Prisma schema is present during dependency installation and client generation.
- 2026-04-20: Fixed container build native binary issues by explicitly installing Linux-native packages for lightningcss and @tailwindcss/oxide in Docker deps stage.
- 2026-04-20: Executed full docker compose smoke validation (startup, health, API reachability, persistence across restart, logs, shutdown) successfully.
- 2026-04-20: Story remains in review with runtime validation evidence captured.

## File List

- _bmad-output/implementation-artifacts/3-4-package-the-application-for-reproducible-docker-based-execution.md (created and finalized)
- _bmad-output/implementation-artifacts/sprint-status.yaml (updated story state)
- next.config.ts (enabled standalone output)
- Dockerfile (created and updated for Linux native CSS build dependencies)
- docker-compose.yml (created)
- .dockerignore (created)
- .env.docker (created)
- docker/entrypoint.sh (created)
- README.md (documented Docker workflow and verification)
- .gitignore (ignored local Docker override/cache files)
- eslint.config.mjs (ignored generated coverage and Playwright output)
- package-lock.json (updated with Next SWC platform packages during build)
- next-env.d.ts (updated by Next build)
- tests/unit/todoRepository.test.ts (removed unused variables from prior assertion change)

## Change Log

- [2026-04-17] Story artifact created and marked ready-for-dev.
- [2026-04-17] Implemented Docker packaging for reproducible local execution, validated build/lint/tests, and moved story to review.
- [2026-04-20] Completed real docker compose runtime validation (health, API checks, persistence, logs, shutdown) and documented results.

## Status

**Current:** review
**Last Updated:** 2026-04-20
