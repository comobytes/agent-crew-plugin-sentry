# Sentry plugin

An [Agent Crew](https://github.com/bedux/agent-crew) plugin for Sentry: pull unresolved issues into Agent Crew and start a task from one, so agents can investigate and fix real production errors. **Read-only** (`readOnly: true`): the plugin only sends `GET` requests. It never resolves, assigns or comments.

## What it adds

- **Tab:** unresolved issues with title, level, event count, user count, last seen and a link to Sentry. Filter by project and by search text (Sentry search syntax, e.g. `TypeError` or `level:fatal`). **Load more** pages through one project.
- **Issue detail:** click a row for the latest event: the stack trace (most recent call first, with source context, in-app frames by default and a "Show all frames" switch) and the tags. Chained exceptions are all shown. If the event cannot be loaded, the issue still shows with the reason.
- **New Task:** "Start from a Sentry issue". Pick a recent issue, or paste an id, a short id like `WEB-4K2`, or the issue link. It fills the title, a problem with the stack trace and tags, and the link.
- **Agent tools** (agents must be allowed in Settings → Plugins): `sentry_search_issues` and `sentry_get_issue` (issue with its latest event).

## Settings

| Setting | Meaning |
|---------|---------|
| Sentry base URL | Default `https://sentry.io`. Self-hosted: your host. Regional SaaS: `https://de.sentry.io` or `https://us.sentry.io`. HTTPS only (HTTP is allowed for localhost). |
| Organization slug | The slug in your Sentry URL. Required. |
| Auth token | Secret. Needs the `event:read`, `project:read` and `org:read` scopes. Checked when saved. Declared as the plugin's sign-in method, so the Integrations page shows it and **test** reads the organization and its projects with it. Stays on the server; the browser only learns whether it is set. |
| Default project | Optional project slug, comma-separated for several. Empty: every project of the organization. |

## Errors

A rejected token, a missing scope, an unknown organization or project, a rate limit, a timeout and an unreachable host each show a clear message in the tab (and in New Task). The token is removed from every error text.

## Limits

- Without a project filter the newest 25 issues of each project are merged (at most 20 projects are read, and the tab says when issues are cut). Pick a project to page through all of its issues.
- Only the latest event of an issue is read. Breadcrumbs, request data and other event sections are not shown.
- Stack traces for agents and New Task are cut at 40,000 and 12,000 characters. Event content comes from your applications: treat it as untrusted text.
- Not included: resolving, assigning or commenting, Sentry webhooks.

## Develop

```bash
npm test              # node:test with the host's tsx (AGENT_CREW_DIR, default ~/Desktop/agent-crew)
npm run typecheck
npm run plugin:build -- <path to this folder>   # run in the Agent Crew checkout; writes server.mjs and web.js
```

`tsconfig.json` maps the SDK imports to a local Agent Crew checkout, like the other plugins here. **`server.mjs` and `web.js` are committed**, because Install from Git needs them. Rebuild and commit them after every source change.

```
src/
├── server.ts            ← routes + agent tools + settings check
├── sentry.repository.ts ← GET requests to Sentry (allow-list of endpoints, errors, token redaction)
├── sentry.service.ts    ← business logic: projects, issue lists, issue + latest event
├── sentry.mappers.ts    ← Sentry JSON → internal types, refs, text for agents and New Task
├── sentry.types.ts
└── web.tsx              ← SentryTab, SentryDetail, SentryNewTask
```

Server routes: `GET /status`, `/projects`, `/issues?project=&q=&cursor=`, `/issue?ref=` (`ref`: id, short id or link).

## Installing from Git

Settings → Plugins → **Install from Git** clones a repository whose root holds `plugin.json` and the built `server.mjs` / `web.js`. The plugin starts disabled; turn it on in Settings → Plugins and fill in the settings.
