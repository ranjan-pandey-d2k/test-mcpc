# Claude Code — Project Workflow Instructions

This file is read automatically by Claude Code at the start of every session.
**Follow every step below for ALL feature/fix requests. No exceptions.**

---

## Monolithic App Stack

- **Runtime**: Node.js 20, Express
- **Tests**: Jest + Supertest (`npm test`)
- **Lint**: ESLint (`npm run lint`)
- **GitHub automation**: `node scripts/devbot/index.js <command>` (devbot)
- **CI**: GitHub Actions (`.github/workflows/ci.yml`)

---

## Mandatory Workflow for Every Feature or Bug Fix

When the user gives ANY prompt like *"add X feature"*, *"fix Y bug"*, *"implement Z"*:

### Step 1 — Create GitHub Issue
```bash
node scripts/devbot/index.js create-issue "<Title>" "<Description>"
```
- Capture the **issue number** from the last line of stdout.
- Label bugs with `bug`, features with `enhancement`.

### Step 2 — Create & Checkout Branch
```bash
node scripts/devbot/index.js create-branch <issueNumber> "<feature-slug>"
```
- Branch naming: `feature/<issue>-<slug>` or `fix/<issue>-<slug>`
- Capture the **branch name** from stdout.

### Step 3 — Write the Code
- Add routes to `src/routes/index.js`
- Add controllers to `src/controllers/<feature>.js`
- Add services (business logic) to `src/services/<feature>.js`
- Add models to `src/models/<feature>.js` (if needed)
- Register any new routes in `src/routes/index.js`

### Step 4 — Write Tests
- Add `tests/<feature>.test.js`
- Cover happy path + at least one error case
- Run locally: `npm test`
- Fix any failures before proceeding.

### Step 5 — Lint
```bash
npm run lint
```
Fix all lint errors before proceeding.

### Step 6 — Push & Open PR
```bash
node scripts/devbot/index.js push-and-pr <issueNumber> "<PR title>" "<PR body>"
```
- Capture the **PR number** from stdout.
- PR title format: `feat: <title> (#<issue>)` or `fix: <title> (#<issue>)`

### Step 7 — QA
```bash
node scripts/devbot/index.js qa <prNumber>
```
- This runs lint + tests + coverage and posts results as a comment on the PR.
- If QA fails, fix the issues, commit, push, and re-run QA.
- Report the QA result to the user with the PR URL.

---

## Devbot Command Reference

| Command | Description |
|---------|-------------|
| `create-issue <title> [body]` | Create GitHub issue |
| `create-branch <num> <slug>` | Create + checkout branch |
| `run-tests` | Run Jest |
| `push-and-pr <num> <title>` | Commit, push, open PR |
| `qa <prNumber>` | Full QA + post PR comment |
| `list-prs` | Show open PRs |

---

## File Layout

```
src/
├── app.js              Express app setup
├── index.js            Server entry
├── config/index.js     Env config
├── routes/index.js     All route definitions  ← add new routes here
├── controllers/        Request handlers
├── services/           Business logic
├── models/             Data models
└── middleware/         logger, errorHandler

tests/                  Jest test files
scripts/devbot/         GitHub automation CLI
.github/workflows/      CI definition
```

---

## Rules

1. **Never** push directly to `main`.
2. **Always** create an issue before writing code.
3. **Always** run `npm test` before opening a PR.
4. **Always** run QA after the PR is created.
5. Commit message format: `feat: <desc>` / `fix: <desc>` / `test: <desc>`
6. Keep controllers thin — business logic lives in services.
