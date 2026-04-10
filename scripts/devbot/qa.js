'use strict';

const { execSync } = require('child_process');
const { getPR, getPRChecks, addPRComment } = require('./github');
const chalk = require('chalk');

// Run a shell command and return { ok, output }
function run(cmd) {
  try {
    const output = execSync(cmd, { encoding: 'utf8', stdio: 'pipe' });
    return { ok: true, output };
  } catch (err) {
    return { ok: false, output: err.stdout + err.stderr };
  }
}

async function runQA(prNumber) {
  const results = [];
  let passed = 0;
  let failed = 0;

  console.log(chalk.cyan('\n── QA Report ─────────────────────────────────────────'));

  // 1. Lint
  const lint = run('npm run lint --silent 2>&1');
  const lintStatus = lint.ok;
  results.push({ check: 'ESLint', passed: lintStatus, detail: lint.ok ? 'No lint errors' : lint.output.slice(0, 300) });
  lintStatus ? passed++ : failed++;
  console.log((lintStatus ? chalk.green('✔') : chalk.red('✖')) + '  Lint');

  // 2. Tests
  const tests = run('npm test -- --json --outputFile=/tmp/jest-results.json 2>&1');
  const testStatus = tests.ok;
  results.push({ check: 'Tests', passed: testStatus, detail: testStatus ? 'All tests passed' : tests.output.slice(0, 300) });
  testStatus ? passed++ : failed++;
  console.log((testStatus ? chalk.green('✔') : chalk.red('✖')) + '  Tests');

  // 3. Test coverage
  const coverage = run('npm run test:coverage -- --coverageThreshold=\'{"global":{"lines":50}}\' 2>&1');
  const covStatus = coverage.ok;
  results.push({ check: 'Coverage (≥50%)', passed: covStatus, detail: covStatus ? 'Coverage threshold met' : 'Coverage below 50%' });
  covStatus ? passed++ : failed++;
  console.log((covStatus ? chalk.green('✔') : chalk.red('✖')) + '  Coverage ≥50%');

  // 4. PR info (checks if PR exists and is open)
  let prInfo = null;
  if (prNumber) {
    try {
      prInfo = await getPR(prNumber);
      const prOpen = prInfo.state === 'open';
      results.push({ check: 'PR Open', passed: prOpen, detail: `PR #${prNumber} state: ${prInfo.state}` });
      prOpen ? passed++ : failed++;
      console.log((prOpen ? chalk.green('✔') : chalk.red('✖')) + `  PR #${prNumber} is open`);

      // 5. CI checks (if available)
      const checks = await getPRChecks(prNumber);
      if (checks.length > 0) {
        const allPassed = checks.every((c) => c.conclusion === 'success' || c.conclusion === null);
        results.push({ check: 'CI Checks', passed: allPassed, detail: checks.map((c) => `${c.name}: ${c.conclusion || 'pending'}`).join(', ') });
        allPassed ? passed++ : failed++;
        console.log((allPassed ? chalk.green('✔') : chalk.yellow('⚠')) + '  CI Checks');
      }
    } catch (err) {
      results.push({ check: 'PR Check', passed: false, detail: err.message });
      failed++;
    }
  }

  // Summary
  console.log(chalk.cyan('──────────────────────────────────────────────────────'));
  console.log(`${chalk.green(passed + ' passed')}  ${failed > 0 ? chalk.red(failed + ' failed') : chalk.gray('0 failed')}\n`);

  // Post QA comment on PR
  if (prNumber) {
    const commentLines = ['## QA Report\n', '| Check | Status | Detail |', '|-------|--------|--------|'];
    results.forEach(({ check, passed: p, detail }) => {
      commentLines.push(`| ${check} | ${p ? '✅ Pass' : '❌ Fail'} | ${detail} |`);
    });
    commentLines.push(`\n**${passed} passed, ${failed} failed**`);
    commentLines.push(`\n_QA run at ${new Date().toISOString()}_`);
    await addPRComment(prNumber, commentLines.join('\n'));
    console.log(chalk.gray('QA results posted to PR #' + prNumber));
  }

  return { passed, failed, results };
}

module.exports = { runQA };
