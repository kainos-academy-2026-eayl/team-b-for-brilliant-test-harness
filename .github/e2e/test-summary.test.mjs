import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./test-summary.mjs', import.meta.url));

test('summarizes Playwright outcomes and errors', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'playwright-summary-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const report = join(dir, 'report.json');
  const output = join(dir, 'summary.json');
  writeFileSync(report, JSON.stringify({
    stats: { expected: 4, unexpected: 1, skipped: 2, flaky: 3 },
    errors: [{}],
  }));
  execFileSync(process.execPath, [script, report, output]);
  assert.deepEqual(JSON.parse(readFileSync(output, 'utf8')), {
    passed: 7, failed: 1, skipped: 2, flaky: 3, errors: 1,
  });
});

test('fails explicitly when Playwright totals are invalid', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'playwright-summary-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const report = join(dir, 'report.json');
  writeFileSync(report, JSON.stringify({ stats: { expected: -1 }, errors: [] }));
  const result = spawnSync(process.execPath, [script, report, join(dir, 'summary.json')]);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr.toString(), /does not contain valid test totals/);
});
