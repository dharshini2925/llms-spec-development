import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { basename, dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = realpathSync(fileURLToPath(new URL('../../', import.meta.url)));
const backend = resolve(root, 'backend');

function isChild(parent, child) {
  const route = relative(parent, child);
  return route && route !== '..' && !route.startsWith(`..${sep}`) && !isAbsolute(route);
}

export function runChecks(verbose) {
  const buildParent = resolve(backend, 'target');
  if (!isChild(root, realpathSync(backend))) throw new Error('The backend directory must be inside the workspace.');
  mkdirSync(buildParent, { recursive: true });
  const target = realpathSync(buildParent);
  if (!isChild(root, target)) throw new Error('The quality build output must be inside the workspace.');
  const work = mkdtempSync(resolve(target, 'quality-'));
  const javaArgs = ['-B', '-ntp', '-o', '-Pquality', `-Dlms.build.directory=target/${basename(work)}/backend`, 'verify'];
  const javaCommand = process.platform === 'win32'
    ? ['cmd.exe', ['/d', '/s', '/c', `mvn.cmd ${javaArgs.join(' ')}`]]
    : ['mvn', javaArgs];
  const checks = [
    ['JavaScript and React lint', process.execPath, ['node_modules/eslint/bin/eslint.js', '--max-warnings=0', '.'], root, 25_000],
    ['CSS lint', process.execPath, ['node_modules/stylelint/bin/stylelint.mjs', 'src/**/*.css', '--max-warnings=0'], root, 25_000],
    ['Node tests', process.execPath, ['--test'], root, 40_000],
    ['Optimized Vite build', process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--outDir', resolve(work, 'frontend')], root, 40_000],
    ['Java lint, integration tests, and package', ...javaCommand, backend, 110_000],
  ];

  try {
    const failures = [];
    for (const [label, command, args, cwd, timeout] of checks) {
      const result = spawnSync(command, args, { cwd, timeout, encoding: 'utf8', windowsHide: true });
      const passed = result.status === 0 && !result.error;
      if (!passed) failures.push(label);
      if (verbose) {
        console.log(`\n${passed ? 'PASS' : 'FAIL'} ${label}`);
        if (result.stdout) console.log(result.stdout.trimEnd());
        if (result.stderr) console.error(result.stderr.trimEnd());
        if (result.error) console.error(result.error.message);
      }
    }
    return failures;
  } finally {
    const output = realpathSync(work);
    if (dirname(output) === target && basename(output).startsWith('quality-')) {
      rmSync(output, { recursive: true, force: true, maxRetries: 3 });
    }
  }
}
