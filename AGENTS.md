# Repository Guidelines

## Frontend Requirements

Follow [the responsive and reactive frontend rule](.codex/frontend.md) whenever you create or update a website, page, or form.

## Project Structure and Scope

This repository currently contains the draft product requirements in `LMSPrd.pdf` and the derived MVP scope in `project-scope.md`. Read both before proposing changes. The scope identifies P0 and P1 requirements, release checks, exclusions and decisions awaiting stakeholder confirmation. Course names, prices and targets are illustrative.

React components and frontend tests live in `src/`. Spring Boot source, schema, and integration tests live in `backend/`. The PDF search service and its tests live in `mcp-demo/`. Product specifications live in `specs/`.

## Build, Test and Development

Follow the [code quality lifecycle](.codex/hooks/README.md) for code changes. Run `npm run lint` for static checks and `npm run quality` for lint, tests, and production builds.

Use the setup commands in `README.md` to run Vite and Spring Boot locally. Keep development, staging and production configurations separate.

## Coding Style and Documentation

Follow ESLint, Stylelint, and the Java compiler lint checks. Use descriptive names and keep changes focused on the agreed MVP. Update `project-scope.md` when requirements or acceptance criteria change, and distinguish confirmed decisions from proposals.

## Testing Guidelines

Run Node tests with `npm test` and Spring Boot integration tests with `mvn test` from `backend/`. Add tests for implemented behavior, especially verified payment and enrollment, duplicate payment notifications, authorization, saved progress and unpublished courses. Check core journeys on mobile, tablet and desktop, including keyboard navigation and 320 CSS-pixel width.

## Security and Configuration

Keep secrets outside source control. Enforce authentication, role checks and input validation on protected endpoints. Grant course access only after verified server-side payment confirmation; handle repeat notifications idempotently. Store prices in integer minor units with currency codes, and let the payment provider handle payment data.

## Contributions

No Git history is available here to establish a commit convention. Use concise, descriptive commit messages. In pull requests, explain the change and validation performed, link the relevant issue when available, and include screenshots for visible interface changes. Call out unresolved scope or security decisions.
