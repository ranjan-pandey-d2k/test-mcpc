'use strict';

require('dotenv').config();
const { Octokit } = require('@octokit/rest');
const config = require('../../src/config');

let _octokit;

function getClient() {
  if (!_octokit) {
    if (!config.github.token) {
      throw new Error('GITHUB_TOKEN is not set in .env');
    }
    _octokit = new Octokit({ auth: config.github.token });
  }
  return _octokit;
}

function repo() {
  if (!config.github.owner || !config.github.repo) {
    throw new Error('GITHUB_OWNER and GITHUB_REPO must be set in .env');
  }
  return { owner: config.github.owner, repo: config.github.repo };
}

// ── Issues ─────────────────────────────────────────────────────────────────

async function createIssue(title, body, labels = ['enhancement']) {
  const octokit = getClient();
  const { data } = await octokit.issues.create({
    ...repo(),
    title,
    body,
    labels,
  });
  return { number: data.number, url: data.html_url, title: data.title };
}

async function closeIssue(issueNumber) {
  const octokit = getClient();
  await octokit.issues.update({ ...repo(), issue_number: issueNumber, state: 'closed' });
}

// ── Pull Requests ──────────────────────────────────────────────────────────

async function createPR({ title, body, head, base = 'main' }) {
  const octokit = getClient();
  const { data } = await octokit.pulls.create({
    ...repo(),
    title,
    body,
    head,
    base,
    draft: false,
  });
  return { number: data.number, url: data.html_url, state: data.state };
}

async function getPR(prNumber) {
  const octokit = getClient();
  const { data } = await octokit.pulls.get({ ...repo(), pull_number: prNumber });
  return data;
}

async function getPRChecks(prNumber) {
  const octokit = getClient();
  const pr = await getPR(prNumber);
  const { data } = await octokit.checks.listForRef({
    ...repo(),
    ref: pr.head.sha,
  });
  return data.check_runs;
}

async function addPRComment(prNumber, comment) {
  const octokit = getClient();
  await octokit.issues.createComment({
    ...repo(),
    issue_number: prNumber,
    body: comment,
  });
}

async function listOpenPRs() {
  const octokit = getClient();
  const { data } = await octokit.pulls.list({ ...repo(), state: 'open' });
  return data.map((p) => ({ number: p.number, title: p.title, branch: p.head.ref, url: p.html_url }));
}

module.exports = { createIssue, closeIssue, createPR, getPR, getPRChecks, addPRComment, listOpenPRs };
