# Sentry plugin

An [Agent Crew](https://github.com/comobytes/agent-crew) plugin for Sentry: pull unresolved issues into Agent Crew and start a task from one, so agents can investigate and fix real production errors. **Read-only** (`readOnly: true`): the plugin only sends `GET` requests. It never resolves, assigns or comments.

## What it adds

- **Tab:** unresolved errors **grouped per project**. Left column: projects (with unresolved counts), level (info is off by default) and environment (every one named `production` or `prod` by default). Projects, levels and environments are filter pills; pick several, or **all**. Only the environments of the picked projects are offered (those seen in their events; hidden ones are left out). Toolbar: search (within `is:unresolved`, `/` focuses it), period (24h / 14d: errors seen in that time) and sort (last seen / events / users / first seen). Each project is a collapsible section with **triage project** and "+ show N more". A row shows the level, error type, message, short ID, culprit, new / regressed / escalating tags, a chart of events over the period, events, users and last seen.
- **Run a task or a skill from an error:** every row has **task** (opens New Task filled in and linked to the issue, with the mapped repo) and **⋮** (the skill menu). Select rows to get the bulk bar: **run skill on N** and **one task for N**. A row shows `● running` while a run linked to its short ID is running and `✓ … · PR →` when it is done; this comes from the host's runs, so it survives a reload.
  - A skill starts **right away** as an interactive session, in a new git worktree of the repository (a skill from that repository must be committed in its `.claude/skills`). There is one session per issue; its task holds the issue and its latest stack trace. **triage project** starts one session listing the project's issues loaded in the tab. The task button with a default skill and a mapped repository asks nothing first, and event content is text from your applications, so treat it as untrusted.
- **Detail panel:** click a row. Level, short ID, tags, type and message, events / users / first / last, **start task** and **run skill**, then the latest event as **stack** (in-app frames, the code around the crashing line, "+ N framework frames hidden"), **breadcrumbs** and **tags** (release, environment, browser, url, handled).
- **States:** not set up, token rejected (401), token missing a scope, host unreachable (keeps the last list, with retry), loading, and empty (with "show 14d" and "all projects").
- **New Task:** "Start from a Sentry issue". Pick a recent issue, or paste an id, a short id like `WEB-4K2`, or the issue link.
- **Agent tools** (agents must be allowed in Settings → Plugins): `sentry_search_issues` and `sentry_get_issue` (issue with its latest event).

### What needs the host

The tab uses these host features when they exist and disables the matching buttons (with a note) when they do not. `startTask` comes with the SDK; the others are not part of it and are typed in `src/sentry.host.ts`.

| Host feature | Used for | Without it |
|--------------|----------|------------|
| `ctx.newTask(draft)` | task, start task, one task for N. The draft carries `repoPath` for hosts that read it. | the buttons are disabled |
| `ctx.startTask(task, options)` (in the SDK) | the skill menu, the task button with a default skill, triage project | disabled: "Running a skill needs a newer Agent Crew" |
| `ctx.listSkills()` | the skill menu | `sentry-issue-triage` and `sentry-daily-triage` are offered |
| `ctx.openRun(id)` | opening a running run from its row | the row shows the run without a link |

The "use this skill as the default for <project>" box is kept in this browser (a plugin cannot write its own settings). A default from the settings applies to everyone.

## Settings

| Setting | Meaning |
|---------|---------|
| Sentry base URL | Default `https://sentry.io`. Self-hosted: your host. Regional SaaS: `https://de.sentry.io` or `https://us.sentry.io`. HTTPS only (HTTP is allowed for localhost). |
| Organization slug | The slug in your Sentry URL. Required. |
| Auth token | Secret. Needs the `event:read`, `project:read` and `org:read` scopes. Checked when saved. Declared as the plugin's sign-in method, so the Integrations page shows it and **test** reads the organization and its projects with it. Stays on the server; the browser only learns whether it is set. |
| Default project | Optional project slug, comma-separated for several. Empty: every project of the organization. |
| Project → repository | Where tasks and skills run: `web=/Users/me/web, api=/Users/me/api` (absolute paths). A project with no entry asks for a repo in the skill confirm step. |
| Default skill per project | Optional: `web=sentry-issue-triage`. What the task button runs for that project, and what **triage project** runs (default `sentry-daily-triage`). |

## Errors

A rejected token, a missing scope, an unknown organization or project, a rate limit, a timeout and an unreachable host each show a clear message in the tab (and in New Task). The token is removed from every error text.

## Limits

- Without a project filter the newest 25 issues of each project are read (at most 20 projects, and the tab says when issues are cut); "+ show N more" pages through one project.
- The level counts are of the issues loaded. Settings are saved in Settings → Plugins, not in the tab.
- Only the latest event of an issue is read: its stack, the last 30 breadcrumbs and its tags.
- Stack traces for agents and New Task are cut at 40,000 and 12,000 characters. Event content comes from your applications: treat it as untrusted text.
- Not included: resolving, assigning or commenting, Sentry webhooks.

## Develop

Written in TypeScript against [`@comobytes/agent-crew-sdk`](https://www.npmjs.com/package/@comobytes/agent-crew-sdk). The version is pinned exactly: before 1.0, any release may break plugins. The UI uses the shared base components of [`@comobytes/agent-crew-ui`](https://github.com/comobytes/agent-crew-ui) (also pinned): import them by subpath, without `UIProvider`, and take colours and radii from its tokens. After `npm install` (and, for lint, `npm ci --prefix tools/lint`):

```bash
npm run build         # bundles src/ into server.mjs and web.js (npm run watch rebuilds on change)
npm test              # node:test with tsx
npm run typecheck
npm run lint          # ESLint on src/, with a copy of the app's rules (tools/lint/)
```

**`server.mjs` and `web.js` are committed**, because Install from Git needs them. Rebuild and commit them after every source change.

```
src/
├── server.ts            ← routes + agent tools + settings check
├── sentry.repository.ts ← GET requests to Sentry (allow-list of endpoints, errors, token redaction)
├── sentry.service.ts    ← business logic: projects with counts, filtered issue lists, issue + latest event
├── sentry.mappers.ts    ← Sentry JSON → internal types, settings parsing, runs → row states, task drafts
├── sentry.view.ts       ← pure helpers of the tab (levels, grouping, skills, failures, sparkline)
├── sentry.host.ts       ← the optional host features the tab uses
├── sentry.types.ts
├── SentryTab / SentrySidebar / SentryGroup / SentryRow / SentryDetail
├── SentrySkillMenu / SentrySkillConfirm / SentryStates / SentryBits
└── web.tsx
```

Server routes (all `GET`): `/status`, `/projects` and `/issues` (`project`, `q`, `environment`, `period`, `sort`, `cursor`; repeat `project` and `environment` for several), `/environments`, `/issue?ref=` (`ref`: id, short id or link), `/runs` (what was started from each issue, by link label).

## Installing from Git

Settings → Plugins → **Install from Git** clones a repository whose root holds `plugin.json` and the built `server.mjs` / `web.js`. The plugin starts disabled; turn it on in Settings → Plugins and fill in the settings.
