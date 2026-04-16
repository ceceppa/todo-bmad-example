# Epic 3 Sprint Plan: Local Execution, Quality, and Deployment

**Status:** Ready for Development  
**Date:** 2026-04-16  
**Epic 3:** Local Execution, Quality, and Deployment

---

## Overview

Epic 3 shifts focus from user-facing features to developer infrastructure and quality assurance. The epic has four stories:

1. **Story 3-1:** Establish clear local development workflow
2. **Story 3-2:** Add unit and integration test coverage
3. **Story 3-3:** Add end-to-end browser-level testing
4. **Story 3-4:** Package application for Docker-based reproducible execution

**Goal:** By the end of Epic 3, the application is locally runnable with demonstrated test coverage and reproducible Docker-based execution.

---

## Context from Epic 2 Retrospective

### Assets Completed in Epic 2
- ✅ Full completion and deletion workflows
- ✅ Error handling and retry patterns (shared `useMutation`/`useFetch` hooks)
- ✅ Accessibility hardening (semantic structure, live regions, focus management)
- ✅ All 4 stories done with production build passing

### Action Items from Epic 2 Retro (To Complete Before Epic 3 Starts)

| Action | Owner | Why |
|--------|-------|-----|
| **Add primitive component tests** | Team | Unit tests for Button, Input, useFetch, useMutation |
| **Document fetch/mutation pattern** | Charlie (Senior Dev) | Codify the pattern in project-context.md |
| **Create A11y acceptance checklist** | Dana (QA) | Gate all future UI work with formal A11y validation |
| **Review Epic 3 story specs for pattern risk** | Amelia (Facilitator) | Avoid mid-epic refactors |

**Status:** These items are prerequisite blockers for Epic 3 execution quality.

---

## Epic 3 Story Breakdown

### Story 3-1: Run the Product Locally with a Clear Development Workflow

**Objective:** Developers can clone the repo and start the app locally with clear, documented setup.

**Key Acceptance Criteria:**
- [ ] Documented setup instructions (dependencies, environment, database setup)
- [ ] Running `npm install`, environment config, `prisma migrate`, `npm run dev` works
- [ ] Developer can understand project structure from README and file layout
- [ ] Local app runs against SQLite database as configured
- [ ] Troubleshooting guide for common setup failures

**Dependencies:**
- Requires existing: Project structure, Prisma setup, Next.js config
- Does NOT require: Docker, automated test suite, E2E tests

**Estimated Work:**
- README updates and clarity (20%)
- Environment setup documentation (30%)
- Troubleshooting guide (20%)
- Validation on clean checkout (30%)

---

### Story 3-2: Add Unit and Integration Test Coverage for the Core Todo Flows

**Objective:** Core API and business logic has meaningful automated test coverage.

**Key Acceptance Criteria:**
- [ ] Unit tests for API endpoints: GET /api/todos, POST, PUT, DELETE
- [ ] Unit tests for Prisma repository layer
- [ ] Integration tests for create → list → complete → delete workflows
- [ ] Tests validate success and error paths
- [ ] Tests validate response envelope structure and error handling
- [ ] Achieve ≥70% code coverage for business logic
- [ ] Tests run via `npm test` in CI-friendly format

**Dependencies:**
- Prerequisite from Epic 2: Add primitive component tests (Button, Input, hooks)
- Requires: API endpoints, repository layer, existing Vitest setup

**Estimated Work:**
- Primitive component tests (prerequisite cleanup) (25%)
- API endpoint tests (30%)
- Repository layer tests (20%)
- Integration workflow tests (25%)

---

### Story 3-3: Add End-to-End Coverage for Core User Journeys

**Objective:** Browser-level automated tests validate core workflows end-to-end.

**Key Acceptance Criteria:**
- [ ] E2E tests for create → list → view workflow
- [ ] E2E tests for complete task flow
- [ ] E2E tests for delete task flow
- [ ] E2E tests for error handling and retry (e.g., simulate failed API)
- [ ] E2E tests validate accessibility (keyboard, screen reader context)
- [ ] At least 5 passing Playwright tests covering core journeys
- [ ] Tests runnable via `npm run test:e2e` or similar
- [ ] Tests work in CI environment (headless Chrome)

**Dependencies:**
- Requires: Playwright configured, API running in test environment
- Recommended from Epic 2: A11y acceptance checklist (so E2E validates A11y)

**Estimated Work:**
- Playwright setup and fixtures (20%)
- Core journey tests (create, complete, delete) (40%)
- Error path tests (retry, failed API) (20%)
- Accessibility validation (keyboard, reader) (20%)

---

### Story 3-4: Package the Application for Reproducible Docker-Based Execution

**Objective:** Full stack runs reproducibly via `docker-compose up`.

**Key Acceptance Criteria:**
- [ ] Dockerfile defined for multi-stage build (dependencies → build → runtime)
- [ ] docker-compose.yml orchestrates app + database services
- [ ] Environment configuration handled via .env or docker-compose
- [ ] SQLite data persists across container restarts (volume mount)
- [ ] Running `docker-compose up` starts the app and makes it accessible
- [ ] Logs are visible for troubleshooting (e.g., `docker-compose logs app`)
- [ ] Documented command for starting and stopping the stack
- [ ] Post-startup verification (e.g., health check endpoint or curl test)

**Dependencies:**
- Requires: Working local development setup (Story 3-1)
- Requires: Application stable and tested (Stories 3-2, 3-3)
- Does NOT require: Kubernetes, advanced orchestration, multi-environment configs

**Estimated Work:**
- Dockerfile creation (30%)
- docker-compose.yml setup (25%)
- Environment and secrets handling (15%)
- Documentation and verification (30%)

---

## Development Sequence

**Recommended Order:**

1. **Story 3-1 First** → Ensures everyone can run the app locally before writing tests
2. **Story 3-2 Second** → Unit/integration tests validate the code being packaged
3. **Story 3-3 Third** → E2E tests validate behavior in realistic browser environment
4. **Story 3-4 Last** → Package the validated, tested application for reproducible execution

**Parallelization Possible:**
- Stories 3-2 and 3-3 could run in parallel (different test layers)
- Story 3-4 has hard dependency on 3-1 (needs working local setup)

---

## Preparation Checklist Before Starting Story 3-1

**From Epic 2 Retrospective Action Items:**

- [ ] **Primitive component tests added** (Button, Input, useFetch, useMutation)
  - Reduces risk of regressions when infrastructure changes
  - Gives confidence to test infrastructure improvements

- [ ] **Fetch/mutation pattern documented** in project-context.md
  - Developers understand the hook contract
  - Future stories follow established patterns
  - Prevents inconsistent implementations

- [ ] **A11y acceptance checklist formalized** (Axe + manual review)
  - Any UI changes in Stories 3-3 (E2E tests) leverage checklist
  - Sets precedent for future epics

- [ ] **Epic 3 story specs reviewed** for pattern/refactor risk
  - No surprises mid-epic

---

## Success Criteria for Epic 3

✅ **Story 3-1:** README updated, local setup documented, repo is runnable  
✅ **Story 3-2:** ≥70% coverage on core logic, API tests passing  
✅ **Story 3-3:** ≥5 E2E tests passing, core journeys validated in browser  
✅ **Story 3-4:** `docker-compose up` starts full stack, persistent data works  

**Overall:** Application is locally runnable, comprehensively tested (unit → integration → E2E), and reproducibly executable via Docker.

---

## Risks & Mitigation

| Risk | Mitigation |
|------|-----------|
| Test infrastructure complexity | Start with simple unit tests, let complexity emerge naturally |
| Docker knowledge gaps | Pair on Dockerfile/compose if needed; reference official docs |
| E2E test flakiness | Use solid test fixtures, avoid timing-dependent assertions |
| Prerequisite delays | Complete primitive tests NOW, don't defer to Story 3-2 |

---

## Next Steps

1. **NOW:** Complete Epic 2 action items (primitive tests, docs, A11y checklist)
2. **Sprint Start:** Begin Story 3-1 (local dev workflow)
3. **After 3-1:** Proceed to 3-2 (test coverage)
4. **Parallel or Sequential:** 3-2 and 3-3 (unit/integration and E2E)
5. **Final:** 3-4 (Docker packaging)

---

**Sprint Plan Ready for Execution**

Status: ✅ Ready for Development  
Last Updated: 2026-04-16
