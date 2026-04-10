#!/usr/bin/env node
'use strict';

require('dotenv').config();
const { Command } = require('commander');
const chalk = require('chalk');
const ora = require('ora');
const simpleGit = require('simple-git');
const { execSync } = require('child_process');

const github = require('./github');
const { runQA } = require('./qa');

const git = simpleGit();
const program = new Command();

program
  .name('devbot')
  .description('Automated GitHub workflow: issue → branch → code → test → PR → QA')
  .version('1.0.0');

// ── Helper ─────────────────────────────────────────────────────────────────

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 50);
}

function sh(cmd) {
  return execSync(cmd, { encoding: 'utf8', stdio: 'pipe' }).trim();
}

// ── Commands ───────────────────────────────────────────────────────────────

program
  .command('create-issue <title> [body]')
  .description('Create a GitHub issue and print its number')
  .option('-l, --labels <labels>', 'Comma-separated labels', 'enhancement')
  .action(async (title, body = '', opts) => {
    const spinner = ora(`Creating issue: "${title}"`).start();
    try {
      const labels = opts.labels.split(',').map((l) => l.trim());
      const issue = await github.createIssue(title, body || `Feature request: ${title}`, labels);
      spinner.succeed(chalk.green(`Issue #${issue.number} created`));
      console.log(chalk.gray(`  → ${issue.url}`));
      console.log(issue.number); // machine-readable last line
    } catch (err) {
      spinner.fail(chalk.red(err.message));
      process.exit(1);
    }
  });

program
  .command('create-branch <issueNumber> <featureSlug>')
  .description('Create and checkout a feature branch tied to an issue')
  .action(async (issueNumber, featureSlug) => {
    const branch = `feature/${issueNumber}-${slugify(featureSlug)}`;
    const spinner = ora(`Creating branch: ${branch}`).start();
    try {
      const status = await git.status();
      const baseBranch = status.current;

      // Make sure local main/master is up to date
      try { await git.pull('origin', baseBranch); } catch (_) { /* ok if no remote yet */ }

      await git.checkoutLocalBranch(branch);
      spinner.succeed(chalk.green(`Checked out branch: ${branch}`));
      console.log(branch); // machine-readable
    } catch (err) {
      spinner.fail(chalk.red(err.message));
      process.exit(1);
    }
  });

program
  .command('run-tests')
  .description('Run tests and report result')
  .action(() => {
    const spinner = ora('Running tests…').start();
    try {
      sh('npm test 2>&1');
      spinner.succeed(chalk.green('All tests passed'));
    } catch (err) {
      spinner.fail(chalk.red('Tests failed'));
      console.error(err.message);
      process.exit(1);
    }
  });

program
  .command('push-and-pr <issueNumber> <prTitle> [prBody]')
  .description('Push current branch and open a pull request')
  .option('-b, --base <base>', 'Base branch', 'main')
  .action(async (issueNumber, prTitle, prBody = '', opts) => {
    const spinner = ora('Pushing branch…').start();
    try {
      const status = await git.status();
      const branch = status.current;

      // Stage all, commit, push
      await git.add('.');
      await git.commit(`feat: ${prTitle} (closes #${issueNumber})`);
      await git.push('origin', branch, ['--set-upstream']);
      spinner.text = 'Creating pull request…';

      const body = [
        prBody || `Implements the feature requested in #${issueNumber}.`,
        '',
        `Closes #${issueNumber}`,
        '',
        '## Changes',
        '- (describe changes here)',
        '',
        '## Test plan',
        '- [ ] Unit tests pass',
        '- [ ] Manual smoke test',
      ].join('\n');

      const pr = await github.createPR({
        title: prTitle,
        body,
        head: branch,
        base: opts.base,
      });

      spinner.succeed(chalk.green(`PR #${pr.number} created`));
      console.log(chalk.gray(`  → ${pr.url}`));
      console.log(pr.number); // machine-readable
    } catch (err) {
      spinner.fail(chalk.red(err.message));
      process.exit(1);
    }
  });

program
  .command('qa <prNumber>')
  .description('Run full QA suite and post results to a PR')
  .action(async (prNumber) => {
    try {
      const { passed, failed } = await runQA(parseInt(prNumber, 10));
      process.exit(failed > 0 ? 1 : 0);
    } catch (err) {
      console.error(chalk.red(err.message));
      process.exit(1);
    }
  });

program
  .command('list-prs')
  .description('List all open PRs')
  .action(async () => {
    try {
      const prs = await github.listOpenPRs();
      if (prs.length === 0) {
        console.log(chalk.gray('No open PRs'));
        return;
      }
      prs.forEach((p) => {
        console.log(`${chalk.yellow('#' + p.number)} ${p.title} ${chalk.gray('→ ' + p.url)}`);
      });
    } catch (err) {
      console.error(chalk.red(err.message));
      process.exit(1);
    }
  });

program.parse(process.argv);
