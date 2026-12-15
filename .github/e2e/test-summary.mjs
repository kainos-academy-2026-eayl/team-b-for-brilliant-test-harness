import { readFile, writeFile } from 'node:fs/promises';

const [reportPath, summaryPath] = process.argv.slice(2);
if (!reportPath || !summaryPath) {
  throw new Error('Usage: node test-summary.mjs <playwright-json> <summary-json>');
}

const report = JSON.parse(await readFile(reportPath, 'utf8'));
const { expected, unexpected, skipped, flaky } = report.stats ?? {};
if (![expected, unexpected, skipped, flaky].every((value) => Number.isSafeInteger(value) && value >= 0)) {
  throw new Error('Playwright report does not contain valid test totals');
}
if (!Array.isArray(report.errors)) {
  throw new Error('Playwright report does not contain an errors list');
}

const summary = { passed: expected + flaky, failed: unexpected, skipped, flaky, errors: report.errors.length };
await writeFile(summaryPath, `${JSON.stringify(summary)}\n`);
console.log('### Playwright tests');
console.log('| Passed | Failed | Skipped | Flaky |');
console.log('| ---: | ---: | ---: | ---: |');
console.log(`| ${summary.passed} | ${summary.failed} | ${summary.skipped} | ${summary.flaky} |`);
console.log(`\nErrors outside test cases: ${summary.errors}.`);
