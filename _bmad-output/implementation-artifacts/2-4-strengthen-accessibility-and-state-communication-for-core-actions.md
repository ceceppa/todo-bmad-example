# Story 2.4: Strengthen Accessibility and State Communication for Core Actions

Status: ready-for-dev

## Story

As an end user,
I want completion, deletion, feedback, and task states to remain clear and accessible,
So that I can use the product confidently across keyboard and assistive interaction modes.

## Acceptance Criteria

1. **Given** active and completed tasks are displayed in the workspace
   **When** a user views or navigates the list
   **Then** task state distinctions are communicated through more than color alone, including text treatment, iconography, structure, or equivalent accessible cues

2. **Given** the user navigates the core task actions by keyboard
   **When** focus moves through capture, completion, delete, and retry controls
   **Then** focus order is logical, visible, and consistent with the workspace layout

3. **Given** important task action outcomes occur
   **When** loading, success, validation, or failure states are presented
   **Then** status messaging is readable, understandable, and placed close enough to the relevant interaction to preserve orientation

4. **Given** semantic and assistive compatibility are required
   **When** the task list, action controls, and feedback regions are implemented
   **Then** they use semantic structure and accessible naming that support screen reader interpretation of the core workflow

5. **Given** the product targets WCAG AA-aligned behavior
   **When** core action states and controls are reviewed
   **Then** contrast, focus visibility, state communication, and touch target sizing meet the agreed accessibility direction for the MVP

6. **Given** this story finalizes the interaction quality of Epic 2
   **When** it is completed
   **Then** the completion, deletion, and recovery flows present a consistent, accessible, and trustworthy user experience across supported devices

## Tasks / Subtasks

### Task State Communication (AC: 1)
- [ ] Ensure completed tasks use non-color-only indicators (AC: 1)
  - [ ] Verify completed tasks show strikethrough text (text treatment)
  - [ ] Verify completed tasks show checkmark icon (iconography)
  - [ ] Verify color alone does not communicate state
  - [ ] Test with color-blind simulation to ensure state is distinguishable
- [ ] Ensure active tasks are visually distinct from completed (AC: 1)
  - [ ] Active tasks: normal text, empty circle icon
  - [ ] Completed tasks: strikethrough text, filled circle with checkmark
  - [ ] Spacing and layout consistent between states

### Keyboard Navigation & Focus (AC: 2)
- [ ] Verify logical focus order in task items (AC: 2)
  - [ ] Focus moves: completion button → delete button (left to right)
  - [ ] Focus order consistent across all task items
  - [ ] No focus traps; user can tab through and reach all interactive elements
- [ ] Verify visible focus states on all controls (AC: 2)
  - [ ] Completion button: visible focus ring on keyboard activation
  - [ ] Delete button: visible focus ring on keyboard activation
  - [ ] Error retry buttons: visible focus ring
  - [ ] Focus indicator meets WCAG AA contrast requirements (3:1 minimum)
- [ ] Verify keyboard operability of all actions (AC: 2)
  - [ ] Completion control: activatable via Space or Enter
  - [ ] Delete button: activatable via Space or Enter
  - [ ] Retry buttons: activatable via Space or Enter
  - [ ] Form submission: Enter key submits (when appropriate)

### Accessible Error & Status Messaging (AC: 3, 4)
- [ ] Ensure error messages are screen-reader-announced (AC: 3, 4)
  - [ ] Error text placed near affected interaction (inline or adjacent)
  - [ ] Error announcement logic: role="alert" or similar for dynamic content
  - [ ] Message reads clearly to screen readers: "Failed to delete task. Could not connect to server."
  - [ ] Messages avoid technical jargon (plain language)
- [ ] Ensure loading states communicated accessibly (AC: 3)
  - [ ] Loading indicator announced: "Updating task..." near affected button
  - [ ] Button remains operable or clearly disabled during load
  - [ ] Screen reader announces load status change
- [ ] Ensure retry paths communicate next steps (AC: 3)
  - [ ] Retry button labeled clearly: "Retry" with context (e.g., "Retry delete")
  - [ ] Retry button announcement: distinct from primary action button
  - [ ] Error and retry appear together in logical reading order

### Semantic Structure & Assistive Technology (AC: 4)
- [ ] Verify semantic HTML structure (AC: 4)
  - [ ] Task list uses `<div>` or native list structure (already established pattern)
  - [ ] Action controls are `<button>` elements with accessible labels
  - [ ] Form uses semantic `<form>`, `<label>`, `<input>` structure
  - [ ] Error regions marked with semantic intent (role="alert" or aria-live)
- [ ] Verify accessible labeling (AC: 4)
  - [ ] Completion button aria-label: "Mark complete: Task title" or "Mark incomplete: Task title"
  - [ ] Delete button aria-label: "Delete task: Task title"
  - [ ] Retry button aria-label: "Retry delete" or "Retry update"
  - [ ] Form input label: associated via htmlFor/id
  - [ ] Error message: contextually linked to the affected task
- [ ] Verify screen reader workflow (AC: 4)
  - [ ] User can read task list sequentially: title, date, actions
  - [ ] User understands task state (active vs. completed) without seeing color
  - [ ] User can activate all actions and understand outcomes
  - [ ] User can navigate from error back to affected task

### WCAG AA Compliance Review (AC: 5)
- [ ] Verify color contrast meets WCAG AA (4.5:1 normal text, 3:1 UI components) (AC: 5)
  - [ ] Task text (active): contrast against background
  - [ ] Task text (completed, strikethrough): contrast against background
  - [ ] Error message text: contrast against error box background
  - [ ] Focus indicator: contrast against surrounding elements
  - [ ] Button text: contrast against button background
- [ ] Verify focus visibility meets WCAG AA (AC: 5)
  - [ ] Focus indicator: minimum 3px visible, 3:1 contrast
  - [ ] Focus outline visible on all interactive elements
  - [ ] Focus indicator not removed unless replacement provided
- [ ] Verify touch target sizing (AC: 5)
  - [ ] Action buttons: minimum 44x44px (mobile) or 44x44px (desktop)
  - [ ] Delete button: sufficiently sized and spaced (no accidental clicks)
  - [ ] Retry buttons: adequate size and spacing
- [ ] Verify state communication without relying on color (AC: 5)
  - [ ] Completed state distinguishable via icon, text treatment, or layout
  - [ ] Error state distinguishable via text, icon, or layout (not color alone)
  - [ ] Loading state distinguishable via text or visual indicator (not color alone)

### End-to-End Interaction Quality (AC: 6)
- [ ] Verify complete workflow accessibility (AC: 6)
  - [ ] User can create a task via keyboard and form
  - [ ] User can complete a task via keyboard
  - [ ] User can delete a task via keyboard
  - [ ] User can recover from errors via retry
  - [ ] All outcomes announced to screen readers
- [ ] Verify consistency across all platforms (AC: 6)
  - [ ] Desktop keyboard interaction: logical and predictable
  - [ ] Mobile touch interaction: adequate target sizes and spacing
  - [ ] Screen reader: workflows clear and navigable
  - [ ] Color contrast: meets WCAG AA on all devices/themes
- [ ] Verify graceful degradation (AC: 6)
  - [ ] Styles enhance accessibility without disabling functionality
  - [ ] JavaScript errors do not break semantic structure
  - [ ] Controls remain operable if CSS fails

## Technical Requirements

- **TaskCaptureInput**:
  - Form input must have associated `<label>` (htmlFor/id)
  - Submit button clear and keyboard-accessible
  - Error messages inline and announced
  - Character count accessible (aria-live or aria-describedby)

- **TodoItem**:
  - Completion button aria-label describes both state and action
  - Delete button aria-label describes action clearly
  - Completed task: strikethrough + color change + possible icon
  - Active task: normal text + empty icon
  - Both states distinguishable without color info
  - Error messages placed inline with role="alert" for screen readers
  - Error and retry button in adjacent, readable order

- **TodoListClient**:
  - Render todos in predictable order
  - Maintain focus hierarchy across updates
  - Announce changes via aria-live if list updates dynamically

- **Button Component**:
  - Verify aria-label support if used
  - Verify focus ring styling (visible and contrasty)
  - Verify minimum 44x44px size

- **Input Component**:
  - Verify label association via htmlFor/id
  - Verify error message display
  - Verify placeholder is NOT used as label substitute

- **Contrast & Focus**:
  - Focus ring: 3:1 contrast ratio minimum, 3px minimum width
  - Text: 4.5:1 for normal text, 3:1 for UI components
  - Error text: meets contrast against background
  - All states visually distinct (not color-only)

## Architecture Compliance

- **Semantic HTML**: Use native `<button>`, `<label>`, `<form>` where possible
- **ARIA**: Use aria-label for ambiguous actions; role="alert" for dynamic errors; aria-live for status updates
- **Keyboard Accessibility**: All interactive elements operable via Tab, Space, Enter
- **Screen Reader Support**: Logical reading order, clear labels, status announcements
- **Visual Accessibility**: Adequate contrast, visible focus, non-color-only state indicators
- **Touch Accessibility**: Minimum 44x44px targets, adequate spacing

## File Structure

- `src/features/todos/TaskCaptureInput.tsx` — Verify form accessibility, labels, and error messaging
- `src/features/todos/TodoItem.tsx` — Verify state communication, focus, aria-labels
- `src/features/todos/TodoList.tsx` — Verify list structure and rendering
- `src/components/ui/Button.tsx` — Verify focus ring, aria-label support, sizing
- `src/components/ui/Input.tsx` — Verify label association, error display, sizing
- `tests/unit/TodoItem.test.tsx` — Accessibility tests for state, focus, labels
- `tests/unit/TaskCaptureInput.test.tsx` — Accessibility tests for form, labels, errors
- No integration tests needed for this story (accessibility is UI/presentation layer)

## Previous Story Intelligence

**From Story 2.3 (Error Handling):**
- Error messages now displayed inline with retry options
- Loading states implemented for all actions
- Error and retry buttons available for click/keyboard activation

**From Stories 2.1-2.2 (Complete/Delete):**
- TodoItem component has completion and delete buttons
- Keyboard support (Space/Enter) already implemented in handlers
- Optimistic updates and error recovery working

**From Story 1.4 (Task Capture):**
- TaskCaptureInput form with input and submit button
- Error display already implemented
- Validation working

**From Stories 1.1-1.3 (Foundation):**
- Component library (Button, Input) established
- Styling system with Tailwind CSS
- Design system with color tokens and spacing

## Git Intelligence (Recent Pattern Observations)

- Components use aria-label for action buttons
- Focus handling in keyboard event handlers (Space/Enter)
- Error messages displayed inline near affected interaction
- Loading states prevent duplicate submissions
- Button component has isLoading prop for visual feedback
- Tailwind CSS used for all styling, including focus rings

## Latest Tech Information

- **React 18 & Next.js 16**: Built-in support for aria-label, aria-live, role attributes
- **Tailwind CSS**: Focus ring utilities (focus:ring-2, focus:outline-none)
- **WCAG 2.1 AA**: Live standard; contrast, focus, structure, labels are core requirements
- **Screen Readers**: NVDA (Windows), JAWS (Windows), VoiceOver (macOS/iOS), TalkBack (Android)
- **Keyboard Testing**: Tab order, Focus visibility, Enter/Space activation all standard expectations
- **Touch**: 44x44px minimum recommended by iOS/Android guidelines

## Story Completion Status

**Ready for development with full context:**
- Story requirements clearly defined through acceptance criteria
- Technical requirements specific and actionable
- File locations and component interactions documented
- Accessibility patterns established from previous stories
- Testing approach clear and consistent with existing patterns
- All acceptance criteria mappable to concrete implementation tasks

**Developer has everything needed to implement without ambiguity.**
