# Epic 2 Context: Task Resolution and Recovery

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Epic 2 makes the todo workspace trustworthy once tasks start changing. Users must be able to complete and delete tasks with immediate, local feedback while loading, error, and retry states keep the list understandable. The outcome should feel calm and decisive on both desktop and mobile, with accessibility treated as part of the interaction model rather than a final audit.

## Stories

- Story 2.1: Complete Tasks with Clear Persisted State
- Story 2.2: Delete Tasks Without Losing Orientation
- Story 2.3: Handle Loading, Errors, and Retry for Task Actions
- Story 2.4: Strengthen Accessibility and State Communication for Core Actions

## Requirements & Constraints

Core task resolution must cover completion and deletion while keeping the visible list aligned with stored state. Loading, success, and failure states need to be local to the affected interaction instead of replacing the whole workspace. Failed actions must preserve orientation, avoid duplicate or phantom updates, and provide an obvious retry path.

Accessibility is a first-class requirement for this epic. Core actions must be keyboard operable, focus states must remain visible, task states cannot rely on color alone, and status changes must be communicated through semantic structure and accessible messaging. The product targets WCAG AA-aligned behavior, including sufficient contrast, minimum touch target sizing, and zero critical accessibility violations in review.

The MVP stays intentionally narrow. There is no task editing, authentication, collaboration, search, or real-time synchronization. Error copy must remain sanitized and understandable, and the UI should stay calm rather than alarming even during failure and recovery.

## Technical Decisions

The frontend uses Next.js App Router with React client components for interactive task flows. Read state is handled through the shared SWR-backed useFetch hook, and create, update, and delete actions use the shared useMutation hook so action lifecycle handling stays consistent. Todo API responses follow the standardized envelope shape with either data or an error object, and client components must extract human-readable messages from that contract.

Todo data remains behind the repository boundary and is persisted through Prisma with SQLite. Route handlers are REST-style and validate external input with Zod. Client-side task actions should use optimistic updates where they improve responsiveness, but they must roll back on failure so visible state never implies a persisted change that did not happen.

The feature-oriented structure under src/features/todos and the shared primitives under src/components/ui should be preserved. Shared Button and Input primitives are expected to carry reusable accessibility behavior such as loading semantics, visible focus treatment, and label or error association support.

## UX & Interaction Patterns

The Quiet Canvas direction remains the governing interaction style. The task list is the dominant surface, with generous spacing and restrained feedback that stays close to the point of action. Completion should feel satisfying but quiet, using iconography, text treatment, and subtle tone instead of loud celebration. Delete and retry actions should be visually softer than the primary capture flow while remaining obvious and touch friendly.

Loading, error, and retry feedback should appear near the affected task or control so users do not have to rediscover where the problem occurred. Completed state communication must use more than color, and focus indicators should be calm but unmistakable. On mobile, touch targets must remain comfortably large without making the interface feel dense.

## Cross-Story Dependencies

Story 2.4 depends on the completion flow from Story 2.1, the deletion flow from Story 2.2, and the shared loading, error, and retry patterns established in Story 2.3. It also relies on the capture flow and shared primitive layer delivered in Epic 1 because accessibility improvements span the task input, action buttons, and task list presentation.