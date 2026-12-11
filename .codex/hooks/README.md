# Code quality lifecycle

Start Codex in this workspace. Trust the project and review the two entries in the CLI's `/hooks` menu or the desktop app's **Settings > Hooks**. Codex runs trusted project hooks on supported local sessions. The [Codex hook documentation](https://learn.chatgpt.com/docs/hooks) describes discovery and trust.

1. **Implement and check errors.** Keep the change within scope. Review invalid input, empty states, permission boundaries, dependency failures, and retries where they apply.
2. **Review and improve.** Remove duplication or unnecessary complexity introduced by the change. Optimize measured bottlenecks or clear inefficiencies. Preserve behavior and run the relevant checks after each change.
3. **Verify.** Run `npm run lint` for quick JavaScript, React Hooks, and CSS feedback. Run `npm run quality` for the full release check. It adds Node tests, an optimized Vite build, and a Spring Boot package built with Java compiler lint and integration tests. SQL schema behavior is covered by the integration tests.
4. **Resolve and report.** Correct actionable failures in scope. Record the checks that passed, any unresolved failures, and any deployment or environment-specific behavior that still needs verification.

`../hooks.json` registers the lifecycle reminder at prompt submission and the quality gate at every normal turn end. The gate requests one correction pass when checks fail and runs again before that pass ends. If checks still fail, it reports that outcome and stops requesting continuations. The hook checks source and builds in temporary output directories. Refactoring and performance decisions are made through code review.

Use Node.js 22.13+ or 24, Java 17, and Maven. Run `npm ci` first. The gate runs Maven offline. On a fresh machine, use `mvn -B -ntp -Pquality verify` in `backend/` once to populate the Maven cache. The Maven integration tests use H2 and do not require the local PostgreSQL service.
