---
name: code-reviewer
description: Review each newly created or substantially changed UI component or page and record evidence-based findings in the repository's review.html. Use when implementing or reviewing a new component or page.
---

# Component and page code review

After implementing each new UI component or page, and when explicitly asked to review one, review the affected code before declaring the work complete. Include its callers, relevant styles, data flows, requirements and tests. For an existing page or component, apply this workflow when it is substantially changed, rather than for unrelated edits.

Check correctness and failure states, accessibility and keyboard use, responsive behavior, security and privacy boundaries, and meaningful test coverage. Use project requirements and conventions. Run appropriate available checks; distinguish actual results from untested behavior. Report only actionable issues supported by evidence. Do not invent findings, approvals, test results, or visual verification.

Update `review.html` in the repository root for every reviewed component or page, creating it if absent. Preserve previous reviews and any existing report content. Add a dated entry that identifies the component or page and its source files, the scope and checks performed, and a clear outcome. List findings in severity order, each with a file and line reference, impact and recommended correction. If none are found, state that explicitly. Record unverified areas and limitations. Escape any inserted text as HTML and keep the document readable and responsive without external dependencies.

If the current task includes implementation, fix issues within the requested scope when appropriate, rerun relevant checks, and record their final status. Do not silently change unrelated code or remove past findings; mark a finding resolved only when verified. Mention the report path and any outstanding findings in the final response.
