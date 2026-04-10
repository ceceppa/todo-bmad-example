# Sprint Change Proposal

**Date:** 2026-04-10
**Project:** todo-sdd-bmad
**Trigger:** Implementation readiness assessment identified planning inconsistencies blocking clean implementation handoff.
**Review Mode:** Batch
**Approval Status:** Approved and applied on 2026-04-10

## Section 1: Issue Summary

The readiness assessment surfaced three linked planning issues that should be corrected before sprint planning or implementation begins:

1. FR6 is listed in epic coverage but is not explicitly owned by a story in [epics.md](_bmad-output/planning-artifacts/epics.md).
2. FR24 through FR28 remain active requirements in [prd.md](_bmad-output/planning-artifacts/prd.md) but were intentionally removed from active delivery in [epics.md](_bmad-output/planning-artifacts/epics.md).
3. [architecture.md](_bmad-output/planning-artifacts/architecture.md) still recommends post-MVP data model fields such as `dueDate` and `displayOrder`, which conflict with the current MVP scope and UX direction.

These issues were discovered during the implementation-readiness workflow, not during code execution. The evidence is documented in [implementation-readiness-report-2026-04-10.md](_bmad-output/planning-artifacts/implementation-readiness-report-2026-04-10.md).

## Section 2: Impact Analysis

### Epic Impact

- **Epic 1** requires a direct story adjustment so FR6 is traceable to a specific implementation unit.
- **Epic 2** is unaffected.
- **Epic 3** is unaffected structurally, but its value as reviewer evidence depends on whether FR24 through FR28 are formally deferred.

### Story Impact

- **Story 1.2** is the best fit for FR6 because it already owns persisted read behavior and the initial Todo model read path.
- No new story is needed.
- No rollback is needed.

### Artifact Conflicts

- **PRD conflict:** reviewer-oriented FR24 through FR28 are still written as active MVP requirements.
- **Epics conflict:** the active plan documents FR24 through FR28 as de-scoped.
- **Architecture conflict:** optional post-MVP fields in the Todo model create avoidable scope drift pressure.
- **UX impact:** no direct UX rewrite is required, but the architecture mismatch could push implementation away from the calm MVP.

### Technical Impact

- No code or infrastructure changes are required yet.
- The change is limited to planning artifacts.
- The main implementation benefit is reducing ambiguity before sprint planning and story execution.

## Section 3: Recommended Approach

**Selected approach:** Hybrid

- **Option 1: Direct Adjustment** for [epics.md](_bmad-output/planning-artifacts/epics.md) and [architecture.md](_bmad-output/planning-artifacts/architecture.md)
- **Option 3: PRD MVP Review** for [prd.md](_bmad-output/planning-artifacts/prd.md) to formally accept the narrowed reviewer-facing scope

### Rationale

This is not a rollback problem and it does not require a new epic. The fastest and safest course is to tighten the existing plan so all active MVP requirements are explicitly owned and all deferred requirements are consistently marked as deferred across planning artifacts.

### Effort, Risk, Timeline

- **Effort:** Low
- **Risk:** Low
- **Timeline impact:** Minimal; should be resolved before Sprint Planning

## Section 4: Detailed Change Proposals

### 1. Epics Change

**Artifact:** [epics.md](_bmad-output/planning-artifacts/epics.md)

**Story:** Story 1.2: Load Persisted Todos into the Workspace

**OLD:**

```markdown
**FRs implemented:** FR2, FR7, FR8, FR9, FR19, FR21
```

**NEW:**

```markdown
**FRs implemented:** FR2, FR6, FR7, FR8, FR9, FR19, FR21
```

**OLD:**

```markdown
**Given** persisted todo data exists
**When** the todo list is rendered
**Then** each item displays the required task information and completion state clearly enough for immediate scanning
```

**NEW:**

```markdown
**Given** persisted todo data exists
**When** the todo list is rendered
**Then** each item displays the required task information, including basic metadata such as creation time, and completion state clearly enough for immediate scanning
```

**Rationale:** FR6 belongs naturally to the first persisted read story and should be explicit at the story level.

### 2. PRD Change

**Artifact:** [prd.md](_bmad-output/planning-artifacts/prd.md)

**Section:** Reviewer & Traceability Capabilities

**OLD:**

```markdown
### Reviewer & Traceability Capabilities

- FR24: Reviewers can inspect a PRD that defines the product scope, success criteria, journeys, and requirements.
- FR25: Reviewers can trace implemented functionality back to documented requirements and planned scope.
- FR26: Reviewers can inspect evidence of automated testing for the product.
- FR27: Reviewers can inspect deployment assets used to run the product locally.
- FR28: Reviewers can inspect documentation that explains how to set up, run, and evaluate the project.
```

**NEW:**

```markdown
### Reviewer & Traceability Capabilities

Course-correction note 2026-04-10: FR24 through FR28 are retained for traceability to the original review-oriented scope, but they are formally deferred from the active 3-epic MVP delivery plan and will not block current implementation sprint execution.

- FR24: Reviewers can inspect a PRD that defines the product scope, success criteria, journeys, and requirements.
- FR25: Reviewers can trace implemented functionality back to documented requirements and planned scope.
- FR26: Reviewers can inspect evidence of automated testing for the product.
- FR27: Reviewers can inspect deployment assets used to run the product locally.
- FR28: Reviewers can inspect documentation that explains how to set up, run, and evaluate the project.
```

**Rationale:** This keeps the original PRD history intact while formally aligning it to the approved 3-epic implementation scope.

### 3. Architecture Change

**Artifact:** [architecture.md](_bmad-output/planning-artifacts/architecture.md)

**Section:** Data Modeling Approach

**OLD:**

```markdown
**Data Modeling Approach**
- Start with a single primary `Todo` model
- Recommended fields:
  - `id`
  - `title`
  - `description` nullable
  - `completed`
  - `createdAt`
  - `updatedAt`
  - `dueDate` nullable
  - `displayOrder` nullable
- Use hard deletes in MVP instead of soft deletes
- Rationale: keeps CRUD logic simple and matches the learning/demo objective
```

**NEW:**

```markdown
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
```

**Rationale:** This removes ambiguity around advanced task attributes while preserving a future path if scope expands later.

### 4. UX Change

**Artifact:** [ux-design-specification.md](_bmad-output/planning-artifacts/ux-design-specification.md)

**Proposal:** No direct text edit required.

**Rationale:** The UX spec already aligns to the narrowed MVP. The change is to preserve it as the implementation source of truth rather than modifying it.

## Section 5: Implementation Handoff

### Scope Classification

**Moderate**

The change is small in volume but spans multiple planning artifacts and affects scope interpretation. It should be resolved before Sprint Planning so downstream story creation and implementation do not inherit inconsistent inputs.

### Handoff Recipients

- **Product Owner / Developer workflow**
  - Update [epics.md](_bmad-output/planning-artifacts/epics.md)
  - Update [prd.md](_bmad-output/planning-artifacts/prd.md)
  - Update [architecture.md](_bmad-output/planning-artifacts/architecture.md)
- **Sprint Planning workflow after correction**
  - Use the corrected planning set as the new baseline

### Success Criteria

- FR6 is explicitly owned by Story 1.2 in [epics.md](_bmad-output/planning-artifacts/epics.md)
- FR24 through FR28 are consistently marked as deferred-from-active-delivery in [prd.md](_bmad-output/planning-artifacts/prd.md) and [epics.md](_bmad-output/planning-artifacts/epics.md)
- [architecture.md](_bmad-output/planning-artifacts/architecture.md) no longer implies post-MVP fields are part of the current MVP model
- The planning set can pass a quick readiness recheck without the same blockers

## Checklist Summary

- 1.1 Triggering story identified: [x] Done
- 1.2 Core problem defined: [x] Done
- 1.3 Evidence gathered: [x] Done
- 2.1 Current epic impact assessed: [x] Done
- 2.2 Epic-level changes identified: [x] Done
- 2.3 Remaining epics reviewed: [x] Done
- 2.4 Need for new epics assessed: [x] Done
- 2.5 Epic order assessed: [x] Done
- 3.1 PRD conflicts reviewed: [x] Done
- 3.2 Architecture conflicts reviewed: [x] Done
- 3.3 UX conflicts reviewed: [x] Done
- 3.4 Secondary artifact impact reviewed: [x] Done
- 4.1 Direct adjustment evaluated: [x] Viable
- 4.2 Rollback evaluated: [x] Not viable
- 4.3 PRD MVP review evaluated: [x] Viable
- 4.4 Recommended path selected: [x] Done
- 5.1 Issue summary created: [x] Done
- 5.2 Epic and artifact impact documented: [x] Done
- 5.3 Recommended path documented: [x] Done
- 5.4 MVP impact and action plan documented: [x] Done
- 5.5 Agent handoff defined: [x] Done
- 6.1 Proposal completeness reviewed: [x] Done
- 6.2 Proposal accuracy reviewed: [x] Done
- 6.3 User approval obtained: [x] Done
- 6.4 sprint-status update: [N/A] No sprint-status artifact exists yet
- 6.5 Final handoff confirmation completed: [x] Done