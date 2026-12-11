import { readFileSync } from 'node:fs';
import { runChecks } from './run-checks.mjs';

function respond(message) {
  console.log(JSON.stringify(message));
}

const manual = process.argv.includes('--manual');
const event = manual ? {} : JSON.parse(readFileSync(0, 'utf8').replace(/^\uFEFF/, ''));

if (event.hook_event_name === 'UserPromptSubmit') {
  respond({ hookSpecificOutput: {
    hookEventName: 'UserPromptSubmit',
    additionalContext: 'For code changes, follow the lifecycle in .codex/hooks/README.md. Check correctness and error paths, review performance and maintainability, make justified refactors or optimizations, and verify the result. Correct actionable failures in scope and report any checks or deployment conditions you could not verify.',
  } });
} else if (manual || event.hook_event_name === 'Stop') {
  let failures;
  try {
    failures = runChecks(manual);
  } catch (error) {
    if (manual) console.error(error.message);
    failures = ['quality check setup'];
  }

  if (manual) {
    process.exitCode = failures.length ? 1 : 0;
  } else if (failures.length && !event.stop_hook_active) {
    respond({ decision: 'block', reason: `The LMS quality checks failed: ${failures.join(', ')}. Run npm run quality to inspect diagnostics, address actionable issues in scope, rerun checks, and report any remaining blockers.` });
  } else {
    const message = failures.length
      ? `LMS quality checks still failed: ${failures.join(', ')}. Run npm run quality for details.`
      : 'LMS lint, tests, and release builds passed.';
    respond({ systemMessage: message });
  }
} else {
  respond({});
}
