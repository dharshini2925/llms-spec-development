# Responsive and Reactive Frontends

Apply this rule whenever you create a website, page, or form in this repository. Apply it to affected UI when you update an existing feature.

- Build new views with React and reuse the repository’s components and styles. Use fluid layouts that fit mobile, tablet, and desktop screens. At 320 CSS pixels, controls and content must remain usable without page-level horizontal scrolling.
- Connect interactive controls to React state or the appropriate app data. Filters, menus, conditional fields, and other dependent content must update as users interact with them, without a full page reload.
- Give each form accessible labels, keyboard support, and visible focus. Validate inputs and show actionable errors near the relevant fields. Explain any server error and preserve entered values so users can correct and retry.
- For asynchronous submissions, show a pending state, prevent duplicate submissions, and display success only after the operation succeeds. Announce status changes to assistive technology.
- Before completing the change, check the affected UI at mobile, tablet, and desktop widths and navigate it with the keyboard. For forms, exercise valid input, invalid input, submission, and error recovery. Run `npm test` and `npm run build` for frontend code changes and report any checks you could not perform.
