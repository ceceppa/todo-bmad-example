# AI Integration Documentation

## 1. Agent Usage: Which tasks were completed with AI assistance? What prompts worked best?

Overall, the implementation using BMAD was highly successful, though it required strategic manual intervention to maintain architectural consistency. 

* **Models Utilized:** I used more advanced models for complex reasoning tasks (e.g., GPT-based models for generating planning artifacts and architecture) and fast, efficient models (e.g., Claude Haiku) to implement individual user stories.
* **Prompting Strategy:** The AI performed exceptionally well with standard BMAD workflow prompts; no heavily customized prompting was necessary for the baseline code generation.
* **Consistency Challenges:** The primary issue encountered was the AI "forgetting" established architectural decisions across different sessions. For example, during the accessibility (A11y) planning phase, I explicitly defined a shared `Button` and `Input` component. While the AI created these initially, it reverted to using standard HTML `<button>` elements in subsequent stories and failed to reference the shared component in the epic file. I had to manually amend the codebase to enforce this consistency.
* **Accessibility Nuances:** BMAD generated a ticket to strengthen WCAG AA compliance. However, after the AI implemented it, one element still failed the AA contrast ratio check. I had to manually prompt the AI to target and fix that specific contrast failure.

## 2. MCP Server Usage: Which MCP servers did you use? How did they help?

* **Usage:** None. 
* **Reasoning:** No external MCP (Model Context Protocol) servers were necessary for this exercise. The built-in BMAD tools, internal skill prompts, and standard LLM capabilities were entirely sufficient to handle the required project scope and complete the defined user stories.

## 3. Test Generation: How did AI assist in generating test cases? What did it miss?

The AI was capable of writing tests, but it lacked proactivity and required explicit constraints regarding testing environments.

* **Missing Coverage:** Despite instructions to implement tests alongside the code, the AI frequently delivered feature files without accompanying tests. I had to explicitly prompt the AI in follow-up messages to generate the missing test suites.
* **Environment Isolation (Mocking):** When the AI generated tests for the database layer (Prisma), it attempted to execute tests against the actual database, writing to real files. I had to intervene and instruct the AI to mock the Prisma client to ensure tests remained isolated, deterministic, and safe.

## 4. Debugging with AI: Document cases where AI helped debug issues.

While the generated code generally worked as expected with minimal structural errors, the AI was leveraged to debug and fix specific edge cases that surfaced during review:

* **Visual Glitches (Layout Shifts):** I utilized the AI to debug a UI issue where pressing a radio component caused a loading spinner to appear on the left, pushing all other content to the right and causing a jarring visual layout shift. 
* **Accessibility Failures:** As noted above, the AI was used to debug specific WCAG AA contrast failures that were missed during the initial implementation pass.

## 5. Limitations Encountered: What couldn't the AI do well? Where was human expertise critical?

Human expertise and oversight were absolutely critical in three main areas where the AI's default choices fell short:

* **Deep Accessibility State Management:** Even though the application scored 100% on Lighthouse accessibility audits, the AI failed to include dynamic state attributes like `aria-busy` on the shared Button component. Human expertise was required to ensure screen reader users were properly notified of loading states.
* **Modern Data Fetching Patterns:** Left to its own devices, the AI defaulted to using standard `fetch` calls for API interactions. I had to use my architectural judgment to intervene and instruct the AI to use `SWR` instead for better caching, revalidation, and state management.
* **UI/UX Polish:** The AI struggles with the "feel" of an application. The layout shifting issue with the radio component (mentioned above) is a prime example of where the AI wrote technically functional code, but a human was required to identify and correct the poor user experience.

## Documentation of how BMAD guided the implementation

The BMAD framework provided a strict, structured pipeline that prevented scope creep and ensured the project was treated as a professional software artifact rather than a simple coding exercise. Key examples of BMAD's guidance include:

* **Refining the Product Vision:** During the Discovery phase (Step 2), BMAD challenged the initial vision. Instead of letting me build "just another todo app," the AI guided me to reframe the product's core differentiator: a constrained, tightly-scoped application specifically designed to demonstrate end-to-end BMAD workflow mastery, QA discipline, and Dockerized delivery for future evaluators.
* **Expanding User Journeys:** BMAD guided the requirements process by insisting on mapping journeys beyond just the end-user. It automatically prompted the creation of "Evaluator/Reviewer" and "Developer/Operator" journeys, ensuring that traceability, local execution (`docker-compose`), and documentation were treated as first-class architectural requirements.
* **Automated PRD Validation:** Before allowing implementation, BMAD ran a strict validation rubric against the PRD. It successfully flagged that many Non-Functional Requirements (NFRs) were too qualitative (e.g., "effectively immediate") and forced a review of "implementation leakage" (e.g., mentioning Docker inside core capability requirements). 
* **Guided Starter Template Evaluation:** During the Architecture phase, BMAD didn't just ask what to build; it evaluated starter templates. When I specified a preference for Next.js, Prisma, Vitest, and Tailwind, BMAD actively guided the technical structure. It defined the API shapes (REST-style Route Handlers), enforced Zod validation boundaries, and established strict naming/file-structure patterns to prevent "agent drift" during the implementation phase.