# Epic 2 Retrospective: Task Resolution and Recovery

**Date:** 2026-04-16  
**Epic:** 2 — Task Resolution and Recovery  
**Status:** ✅ Complete (4/4 stories done)  
**Facilitated by:** Amelia (Developer)  
**Participants:** Amelia, Alice, Charlie, Dana, Elena, AS (Project Lead)

---

## Overview

Epic 2 delivered full task completion and deletion workflows with graceful error handling, retry paths, and comprehensive accessibility hardening. All four stories reached done status. The epic demonstrated solid pattern work, but surfaced important lessons about mid-epic refactoring, test coverage gaps, and accessibility validation timing.

---

## What Went Well

### ✅ Shared Hook Pattern Breakthrough (Story 2-3)

Mid-epic, the team pivoted from custom hook wiring to a consistent `useMutation` + `useFetch` pattern for all write operations. This decision improved code consistency and made error handling, loading states, and optimistic updates reusable across create, update, and delete flows.

**Impact:** Stories 2-2 through 2-4 moved faster because the foundation was solid and predictable.

**Takeaway:** The instinct to improve the pattern was right. The timing cost some rework, but the benefit was worth it.

### ✅ Error Handling as First-Class (Story 2-3)

Story 2-3 established a calm, local, inline error UX pattern with retry paths. By making error handling a distinct, well-designed story rather than scattered across other work, the team ensured consistency and quality.

**Evidence:** Tasks remain visible during errors, error messages appear near the affected action, retry is obvious, and state never implies a successful change that didn't happen.

### ✅ Accessibility Built In, Not Bolted On (Story 2-4)

Unlike many projects, accessibility wasn't a final polish step. Story 2-4 implemented semantic structure (`<li>` lists, `aria-pressed`, `role="status"`), live regions for announcements, focus management, and visible focus indicators as part of interaction design.

**Evidence:** Keyboard navigation works smoothly, screen reader users get status updates, task states communicate via text + icon + structure (not color alone), and focus hand-off after delete preserves orientation.

### ✅ Team Velocity Post-Stabilization

Once the fetch/mutation pattern locked in, implementation velocity increased. Developers understood the mental model and could contribute confidently.

---

## Challenges & Lessons Learned

### ⚠️ Mid-Epic Pattern Change

**What happened:** Story 2-1 established one hook pattern; mid-way through 2-2, the team recognized a better approach and refactored to `useMutation`/`useFetch`.

**Impact:** The refactor interrupted flow and required rework across stories 2-2 and 2-3.

**Root cause:** Pattern validation happened during execution rather than before story 1 started.

**Lesson:** Invest more in pattern design and validation before the epic begins, or call out explicitly in story 0 that patterns may shift based on learning.

**Recommendation for Epic 3:** Lock patterns earlier. If a pattern hypothesis is weak, test it in a spike before committing the mass of stories to it.

---

### ⚠️ Test Coverage Gaps on Primitives

**What happened:** Stories 2-1 through 2-4 specified comprehensive test coverage. However, the shared primitives (Button, Input components and useFetch/useMutation hooks) have incomplete coverage. Feature tests exist, but primitive unit tests are partial.

**Impact:** Technical debt inherited into Epic 3. When new features build on these primitives, the lack of comprehensive tests increases risk.

**Root cause:** Scope prioritization during implementation. Coverage for feature-level tests (TodoItem, TaskCaptureInput) was prioritized over primitive tests.

**Lesson:** Primitive components are load-bearing. Their test coverage should be non-negotiable, not deferred.

**Recommendation for Epic 3:** Complete primitive test coverage before Epic 3 stories begin. This unblocks and de-risks all future stories.

---

### ⚠️ Accessibility Testing Timing

**What happened:** Story 2-4 hardened accessibility across the todo UI. Late in the epic, a contrast issue on the "Completed" status badge was discovered (dark green text on light sage background failed WCAG AA). It was fixed, but it should not have reached acceptance.

**Impact:** Shows accessibility validation wasn't systematic during story completion.

**Root cause:** No formal accessibility audit step in the definition of done for UI-focused stories.

**Lesson:** A11y testing requires discipline and tooling, not just good intentions.

**Recommendation for Epic 3:** Establish an accessibility checklist (axe automated checks + manual contrast/focus/semantics review) that gates story acceptance for any UI work.

---

## Epic 3: Preparation & Dependencies

Epic 3 focuses on local execution, test coverage, and end-to-end testing. It doesn't depend on new features from Epic 2—it builds the infrastructure quality layer.

**Key dependencies from Epic 2:**
- Stable fetch/mutation hook contracts ✅
- Calm error UX pattern established ✅
- Accessibility patterns documented ✅

**Preparation work before Epic 3 starts:**

| Task | Owner | Why |
|------|-------|-----|
| Add unit tests for Button, Input, useFetch, useMutation | Team | Inherit cleaner test baseline |
| Document fetch/mutation pattern as canonical | Charlie (Senior Dev) | Codify the pattern so future devs don't re-invent it |
| Define A11y acceptance checklist | Dana (QA) | Gate all future UI work |
| Review Epic 3 story specs for pattern risk | Amelia (Facilitator) | Avoid mid-epic refactors |

---

## Team Reflections

**Alice (Product Owner):** "Epic 2 delivered the reliability and accessibility the PRD asked for. The mid-epic pattern change could have derailed us, but the team made the right call. I'm confident Epic 2 is solid."

**Charlie (Senior Dev):** "The fetch/mutation pivot was necessary. But we should have modeled it in a separate spike before committing all stories to it. Lesson learned. The accessibility work was thorough—exactly what I'd want to carry into Epic 3."

**Dana (QA Engineer):** "Testing went smoother this epic. Dev docs improved dramatically. But we need to formalize A11y testing—no more surprises on contrast. And the primitives really do need unit test coverage; we can't keep inheriting gaps."

**Elena (Junior Dev):** "I learned a lot about patterns, error handling, and accessibility. Seeing it all work together on actual stories was way more valuable than reading docs."

---

## Success Criteria Assessment

**✅ All 4 stories marked done**  
**✅ Zero WCAG critical violations (after contrast fix)**  
**✅ Keyboard navigation fully functional**  
**✅ Error recovery patterns working**  
**✅ Optimistic updates rolling back on failure**  
**⚠️ Primitive components partially tested (debt noted)**  

---

## Action Items

### Before Epic 3 Begins

1. **Add primitive component tests** — Button, Input, useFetch, useMutation (Target: 80%+ coverage)
   - Owner: Team
   - Blocker for Epic 3: No, but recommended

2. **Document fetch/mutation pattern** — Add to project-context.md with code examples and error handling contracts
   - Owner: Charlie (Senior Dev)
   - Blocker for Epic 3: No, but recommended

3. **Create A11y acceptance checklist** — Automated (axe) + manual (contrast, focus, live regions, semantics)
   - Owner: Dana (QA Engineer)
   - Blocker for Epic 3: Yes (needed for UI stories in future epics)

4. **Review Epic 3 story specs for pattern risk** — Ensure no implicit mid-epic refactors
   - Owner: Amelia (Facilitator)
   - Blocker for Epic 3: No, but recommended for sprint planning

---

## Continuity to Epic 3

Epic 3 (Local Execution, Quality, Deployment) depends on the stability of Epic 2's primitives and patterns. The action items above ensure Epic 3 starts with a clean, well-tested foundation.

**Next epic does not add new user features—it hardens infrastructure and test coverage.** This gives the team breathing room to address Epic 2's debt (primitive tests, A11y validation) without disrupting Epic 3 momentum.

---

## Lessons Carried Forward

1. **Patterns matter early** — Lock them in before mass of stories; if uncertain, take a dedicated spike.
2. **Primitives are load-bearing** — Their test coverage is non-negotiable.
3. **Accessibility is checked, not assumed** — Formalize the checklist and gate story acceptance.
4. **Mid-epic refactors are okay if bounded** — But call them out upfront to the team.
5. **Error handling patterns pay back** — Investing structure in Story 2-3 accelerated all downstream work.

---

**Retrospective completed:** 2026-04-16  
**Status: Ready for Epic 3 Planning**
