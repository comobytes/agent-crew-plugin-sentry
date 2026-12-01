import type { NewTaskDraft, StartTaskOptions } from '@comobytes/agent-crew-sdk/web';
import type { SentryCrumb, SentryEvent, SentryException, SentryFrame, SentryIssue, SentryProject, SentryRef, SentryRunState, SentryTag } from './sentry.types.js';

export const DEFAULT_BASE_URL = 'https://sentry.io';
const MAX_QUERY = 200;
const MAX_FRAMES = 60;
const MAX_CONTEXT_LINE = 300;
const MAX_TEXT = 40_000;
const MAX_DRAFT = 12_000;
const CONTEXT_RADIUS = 2;
const CONTEXT_FRAMES = 6;
const MAX_CRUMBS = 30;
const MAX_RUNS = 500;

export const PERIODS = ['24h', '14d'] as const;
export const SORTS = ['date', 'freq', 'user', 'new'] as const;
export const DEFAULT_PERIOD = '24h';

type Raw = Record<string, unknown>;
const isRaw = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown): string => (typeof v === 'string' ? v : '');
const num = (v: unknown): number => {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v;
  return typeof n === 'number' && Number.isFinite(n) ? n : 0;
};
const unexpected = (what: string) => new Error(`Unexpected response from Sentry (${what})`);

/** Only web links are ever rendered as links. */
export const toSafeUrl = (v: unknown): string => (/^https?:\/\//i.test(str(v)) ? str(v) : '');

const SEGMENT = /^[A-Za-z0-9_.-]+$/;
const isSegment = (s: string) => SEGMENT.test(s) && !/^\.+$/.test(s);

/** A slug (organization or project) or undefined. Slugs end up in request paths, so only safe characters pass. */
export const toSlugFromInput = (v: unknown): string | undefined => {
  const s = String(v ?? '').trim();
  return isSegment(s) ? s : undefined;
};

export const toOrganizationFromSetting = (v: unknown): string => {
  const s = String(v ?? '').trim();
  if (!s) return '';
  const slug = toSlugFromInput(s);
  if (!slug) throw new Error(`"${s}" is not an organization slug. Use the slug from your Sentry URL, e.g. acme.`);
  return slug;
};

/** "web, api" → ["web", "api"]. Throws on something that is not a slug. */
export const toProjectsFromSetting = (v: unknown): string[] => {
  const seen = new Map<string, string>();
  for (const part of String(v ?? '').split(/[\s,]+/).filter(Boolean)) {
    const slug = toSlugFromInput(part);
    if (!slug) throw new Error(`"${part}" is not a project slug. Use project slugs separated by commas.`);
    if (!seen.has(slug.toLowerCase())) seen.set(slug.toLowerCase(), slug);
  }
  return [...seen.values()];
};

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

/** The base URL without a trailing slash. HTTPS only (HTTP for localhost), no credentials in the URL. */
export const toBaseUrlFromInput = (v: unknown): string => {
  const raw = String(v ?? '').trim() || DEFAULT_BASE_URL;
  const bad = new Error('Sentry base URL must be a https:// address, e.g. https://sentry.io or https://sentry.example.com');
  let u: URL;
  try { u = new URL(raw); } catch { throw bad; }
  if (u.protocol !== 'https:' && !(u.protocol === 'http:' && LOCAL_HOSTS.has(u.hostname))) throw bad;
  if (u.username || u.password) throw new Error('Sentry base URL must not contain a username or password. Put the token in the token setting.');
  return `${u.origin}${u.pathname}`.replace(/\/+$/, '');
};

/** A numeric id, a short id (WEB-4K2) or a link to an issue on this Sentry (also `org.sentry.io` style hosts). */
export const toRefFromInput = (input: unknown, baseUrl: string): SentryRef => {
  const s = String(input ?? '').trim();
  if (/^\d+$/.test(s)) return { kind: 'id', id: s };
  if (/^https?:\/\//i.test(s)) {
    let u: URL | undefined;
    try { u = new URL(s); } catch { /* falls through to the error */ }
    const base = new URL(baseUrl).hostname.toLowerCase();
    const host = u?.hostname.toLowerCase() ?? '';
    if (u && host !== base && !host.endsWith(`.${base}`)) throw new Error(`That link is not on ${base}`);
    const m = u?.pathname.match(/\/issues\/(\d+)(?:\/|$)/);
    if (m) return { kind: 'id', id: m[1] };
  } else if (/^[A-Za-z0-9][A-Za-z0-9_-]*-[A-Za-z0-9]+$/.test(s)) {
    return { kind: 'short', shortId: s.toUpperCase() };
  }
  throw new Error('Enter an issue id, a short id like WEB-4K2, or a link to a Sentry issue');
};

/** The search words, without control characters, capped. */
export const toSearchTextFromInput = (v: unknown): string =>
  // eslint-disable-next-line no-control-regex
  String(v ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, MAX_QUERY);

/** One of the periods the toolbar offers, else the default. */
export const toPeriodFromInput = (v: unknown): string => {
  const s = String(v ?? '').trim();
  return (PERIODS as readonly string[]).includes(s) ? s : DEFAULT_PERIOD;
};

export const toSortFromInput = (v: unknown): string => {
  const s = String(v ?? '').trim();
  return (SORTS as readonly string[]).includes(s) ? s : 'date';
};

/** The environments picked, each one checked; none means all. */
export const toEnvironmentsFromInput = (v: unknown): string[] => [...new Set([v].flat().flatMap((one) => toEnvironmentFromInput(one) ?? []))];

/** An environment name, or undefined for "all". Names end up in a query string only, but keep them plain. */
export const toEnvironmentFromInput = (v: unknown): string | undefined => {
  const s = String(v ?? '').trim();
  if (!s) return undefined;
  if (!/^[A-Za-z0-9 _.:-]{1,64}$/.test(s)) throw new Error(`"${s.slice(0, 40)}" is not an environment name`);
  return s;
};

const LOCAL_PATH = /^(?:\/|~\/|[A-Za-z]:[\\/])\S.*$/;
const toPairsFromSetting = (v: unknown, what: string, check: (value: string, key: string) => string): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const part of String(v ?? '').split(/[\n;,]+/).map((p) => p.trim()).filter(Boolean)) {
    const at = part.indexOf('=');
    const key = at > 0 ? toSlugFromInput(part.slice(0, at)) : undefined;
    const value = at > 0 ? part.slice(at + 1).trim() : '';
    if (!key || !value) throw new Error(`"${part.slice(0, 60)}" is not a ${what}. Use project=value, separated by commas.`);
    out[key.toLowerCase()] = check(value, key);
  }
  return out;
};

/** "web=/Users/me/web, api=~/code/api" → { web: '/Users/me/web', api: '~/code/api' } (keys lower case). */
export const toRepoMapFromSetting = (v: unknown): Record<string, string> =>
  toPairsFromSetting(v, 'project → repository pair', (value, key) => {
    if (!LOCAL_PATH.test(value)) throw new Error(`The repository of ${key} must be an absolute path, e.g. /Users/me/${key}`);
    return value;
  });

/** "web=sentry-issue-triage" → { web: 'sentry-issue-triage' }. */
export const toSkillMapFromSetting = (v: unknown): Record<string, string> =>
  toPairsFromSetting(v, 'project → skill pair', (value, key) => {
    if (!/^[A-Za-z0-9][A-Za-z0-9_:.-]*$/.test(value)) throw new Error(`"${value.slice(0, 40)}" is not a skill name (project ${key})`);
    return value;
  });

/** Runs started from or about an issue, keyed by their link label (a short id, or `triage:<project>`). Running beats done. */
export const fromRunsToRunStates = (runs: { id: string; title: string; status: string; prUrl?: string; links: { label: string }[] }[]): Record<string, SentryRunState> => {
  const out: Record<string, SentryRunState> = {};
  for (const r of runs.slice(0, MAX_RUNS)) {
    const state = r.status === 'done' ? 'done' : /^(failed|cancelled|canceled|error|stopped)$/.test(r.status) ? undefined : 'running';
    if (!state) continue;
    for (const l of r.links) {
      if (!l.label || (out[l.label]?.state === 'running' && state === 'done')) continue;
      out[l.label] = { id: r.id, title: r.title, status: r.status, state, ...(r.prUrl ? { prUrl: toSafeUrl(r.prUrl) || undefined } : {}) };
    }
  }
  return out;
};

export const toCursorFromInput = (v: unknown): string | undefined => {
  const s = String(v ?? '').trim();
  if (!s) return undefined;
  if (!/^[A-Za-z0-9:_-]{1,100}$/.test(s)) throw new Error('Invalid page cursor');
  return s;
};

/** The cursor of `rel="next"; results="true"` in Sentry's Link header, or undefined on the last page. */
export const toNextCursorFromLink = (link: string | null): string | undefined => {
  for (const part of String(link ?? '').split(/,(?=\s*<)/)) {
    if (!/rel="next"/.test(part) || !/results="true"/.test(part)) continue;
    const m = part.match(/cursor="([^"]+)"/);
    if (m && /^[A-Za-z0-9:_-]{1,100}$/.test(m[1])) return m[1];
  }
  return undefined;
};

const fromRawProjectToProject = (v: unknown): SentryProject => {
  const r = isRaw(v) ? v : {};
  const slug = str(r.slug);
  return {
    slug, name: str(r.name) || slug, ...(str(r.platform) ? { platform: str(r.platform) } : {}),
    ...(Array.isArray(r.environments) ? { environments: r.environments.map(str).filter(Boolean) } : {}),
  };
};

/** `[[ts, n], …]` of the first period Sentry sent → the counts. */
const fromRawStatsToStats = (v: unknown): { key: string; values: number[] } => {
  if (!isRaw(v)) return { key: '', values: [] };
  const key = Object.keys(v).find((k) => Array.isArray(v[k])) ?? '';
  const rows = key ? (v[key] as unknown[]) : [];
  return { key, values: rows.map((row) => (Array.isArray(row) ? num(row[1]) : 0)) };
};

export const fromRawIssueToIssue = (v: unknown): SentryIssue => {
  if (!isRaw(v) || !str(v.id)) throw unexpected('issue');
  const stats = fromRawStatsToStats(v.stats);
  return {
    id: str(v.id),
    shortId: str(v.shortId) || str(v.id),
    title: str(v.title) || str(isRaw(v.metadata) ? v.metadata.title : '') || '(no title)',
    culprit: str(v.culprit),
    level: str(v.level) || 'error',
    status: str(v.status),
    count: num(v.count),
    userCount: num(v.userCount),
    firstSeen: str(v.firstSeen),
    lastSeen: str(v.lastSeen),
    url: toSafeUrl(v.permalink),
    project: fromRawProjectToProject(v.project),
    stats: stats.values,
    statsKey: stats.key,
    isNew: v.substatus === 'new',
    regressed: v.substatus === 'regressed',
    escalating: v.substatus === 'escalating',
  };
};

export const fromRawListToIssues = (v: unknown): SentryIssue[] => {
  if (!Array.isArray(v)) throw unexpected('issue list');
  return v.map(fromRawIssueToIssue);
};

export const fromRawListToProjects = (v: unknown): SentryProject[] => {
  if (!Array.isArray(v)) throw unexpected('project list');
  return v.map(fromRawProjectToProject).filter((p) => p.slug);
};

const fromRawFrameToFrame = (v: unknown): SentryFrame => {
  const r = isRaw(v) ? v : {};
  const line = num(r.lineNo);
  const column = num(r.colNo);
  const context = (Array.isArray(r.context) ? r.context : []).flatMap((c): SentryFrame['context'] =>
    Array.isArray(c) && typeof c[0] === 'number' && typeof c[1] === 'string' ? [{ line: c[0], text: c[1].slice(0, MAX_CONTEXT_LINE) }] : []);
  return {
    filename: str(r.filename) || str(r.absPath) || str(r.module) || '(unknown file)',
    function: str(r.function),
    ...(line > 0 ? { line } : {}),
    ...(column > 0 ? { column } : {}),
    inApp: r.inApp === true,
    context,
  };
};

const fromRawExceptionToException = (v: unknown): SentryException => {
  const r = isRaw(v) ? v : {};
  const frames = isRaw(r.stacktrace) && Array.isArray(r.stacktrace.frames) ? r.stacktrace.frames : [];
  const handled = isRaw(r.mechanism) && typeof r.mechanism.handled === 'boolean' ? r.mechanism.handled : undefined;
  return { type: str(r.type) || 'Error', value: str(r.value), frames: frames.slice(-MAX_FRAMES).map(fromRawFrameToFrame), ...(handled === undefined ? {} : { handled }) };
};

export const fromRawEventToEvent = (v: unknown): SentryEvent => {
  if (!isRaw(v)) throw unexpected('event');
  const entries = Array.isArray(v.entries) ? v.entries : [];
  const exceptions = entries.flatMap((e): SentryException[] => {
    if (!isRaw(e) || e.type !== 'exception' || !isRaw(e.data) || !Array.isArray(e.data.values)) return [];
    return e.data.values.map(fromRawExceptionToException);
  });
  const tags = (Array.isArray(v.tags) ? v.tags : []).flatMap((t): SentryTag[] =>
    isRaw(t) && str(t.key) ? [{ key: str(t.key), value: str(t.value) }] : []);
  const breadcrumbs = entries.flatMap((e): SentryCrumb[] => {
    if (!isRaw(e) || e.type !== 'breadcrumbs' || !isRaw(e.data) || !Array.isArray(e.data.values)) return [];
    return e.data.values.flatMap((c): SentryCrumb[] => (isRaw(c)
      ? [{ timestamp: str(c.timestamp), category: str(c.category) || str(c.type), message: str(c.message).slice(0, MAX_CONTEXT_LINE), level: str(c.level) || 'info' }]
      : []));
  }).slice(-MAX_CRUMBS);
  return {
    eventId: str(v.eventID) || str(v.id),
    dateCreated: str(v.dateCreated),
    title: str(v.title),
    message: str(v.message),
    platform: str(v.platform),
    exceptions,
    tags,
    breadcrumbs,
  };
};

const cut = (s: string, max: number, note: string) => (s.length > max ? `${s.slice(0, max)}\n… ${note}` : s);

/** "1.2k" style numbers for the tab. */
export const toCompactCount = (n: number): string => {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}m`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(n);
};

/** `file:line:col in function`. */
export const toLocationFromFrame = (f: SentryFrame): string =>
  `${f.filename}${f.line ? `:${f.line}${f.column ? `:${f.column}` : ''}` : ''}${f.function ? ` in ${f.function}` : ''}`;

const toLinesFromException = (e: SentryException, withContext: boolean): string[] => {
  const lines = [`${e.type}${e.value ? `: ${e.value}` : ''}`];
  let shown = 0;
  // Innermost call first, like Sentry's own view.
  for (const f of [...e.frames].reverse()) {
    lines.push(`  at ${toLocationFromFrame(f)}${f.inApp ? ' [in app]' : ''}`);
    if (withContext && f.inApp && f.line && shown < CONTEXT_FRAMES) {
      const near = f.context.filter((c) => Math.abs(c.line - f.line!) <= CONTEXT_RADIUS);
      for (const c of near) lines.push(`    ${c.line === f.line ? '>' : ' '} ${c.line} | ${c.text}`);
      if (near.length) shown++;
    }
  }
  return lines;
};

const toHeaderFromIssue = (i: SentryIssue): string[] => [
  `Sentry issue ${i.shortId}: ${i.title}`,
  `Project: ${i.project.slug || 'unknown'} · level: ${i.level}${i.status ? ` · status: ${i.status}` : ''} · ${toCompactCount(i.count)} events · ${toCompactCount(i.userCount)} users`,
  `First seen ${i.firstSeen || 'unknown'} · last seen ${i.lastSeen || 'unknown'}`,
  ...(i.culprit ? [`Culprit: ${i.culprit}`] : []),
  ...(i.url ? [`Link: ${i.url}`] : []),
];

/** The issue and its latest event as plain text. `note` says why the event is missing. Event data is untrusted text. */
export const toTextFromIssue = (i: SentryIssue, event?: SentryEvent, note?: string, max = MAX_TEXT): string => {
  const out = toHeaderFromIssue(i);
  if (!event) {
    out.push('', note ? `Latest event could not be loaded: ${note}` : 'No event is available for this issue.');
  } else {
    out.push('', `Latest event ${event.eventId || ''}${event.dateCreated ? ` (${event.dateCreated})` : ''}${event.platform ? ` · platform: ${event.platform}` : ''}`);
    if (event.exceptions.length) {
      out.push('Stack trace (most recent call first; chained exceptions oldest first):');
      for (const e of event.exceptions) out.push('', ...toLinesFromException(e, true));
    } else {
      out.push(event.message || event.title ? `Message: ${event.message || event.title}` : 'The event has no stack trace.');
    }
    if (event.tags.length) out.push('', `Tags: ${event.tags.map((t) => `${t.key}=${t.value}`).join(', ')}`);
  }
  return cut(out.join('\n'), max, 'cut');
};

/** One line per issue, for the agent's search tool. */
export const toLineFromIssue = (i: SentryIssue): string =>
  `${i.shortId} [${i.level}] ${i.title} · ${i.project.slug} · ${toCompactCount(i.count)} events, ${toCompactCount(i.userCount)} users · last seen ${i.lastSeen}${i.url ? `\n  ${i.url}` : ''} (id ${i.id})`;

/** What New Task is filled with. */
export const toDraftFromIssue = (i: SentryIssue, event?: SentryEvent, note?: string, repoPath?: string): NewTaskDraft & { repoPath?: string } => ({
  title: `${i.shortId}: ${i.title}`.slice(0, 200),
  problem: `Investigate and fix this production error from Sentry.\n\n${toTextFromIssue(i, event, note, MAX_DRAFT)}`,
  link: { label: i.shortId, url: i.url || undefined },
  // Hosts that know `repoPath` preselect the repository; older ones ignore it.
  ...(repoPath ? { repoPath } : {}),
});

/** One task for several issues: a summary line per issue, the details are one click away in Sentry. */
export const toDraftFromIssues = (issues: SentryIssue[], repoPath?: string): NewTaskDraft & { repoPath?: string } => ({
  title: `Fix ${issues.length} Sentry errors: ${issues.map((i) => i.shortId).join(', ')}`.slice(0, 200),
  problem: `Investigate and fix these production errors from Sentry.\n\n${issues.map((i) => toHeaderFromIssue(i).join('\n')).join('\n\n')}`.slice(0, MAX_DRAFT),
  link: { label: issues.map((i) => i.shortId).join(' ') },
  ...(repoPath ? { repoPath } : {}),
});

/** The task a skill starts on one issue. It takes no argument, so the text holds all the agent gets. No instruction of its own: the skill says what to do. */
export const toSkillTaskFromIssue = (i: SentryIssue, event?: SentryEvent, note?: string): NewTaskDraft => ({
  title: `${i.shortId}: ${i.title}`.slice(0, 200),
  problem: toTextFromIssue(i, event, note, MAX_DRAFT),
  link: { label: i.shortId, url: i.url || undefined },
});

/** The task of "triage project": the issues the tab has loaded, out of `total` unresolved ones. */
export const toTriageTaskFromProject = (slug: string, issues: SentryIssue[], total: number): NewTaskDraft => ({
  title: `Triage Sentry errors of ${slug}`,
  problem: cut(
    `Triage the unresolved Sentry errors of the project ${slug}. ${issues.length} of ${Math.max(total, issues.length)} are listed below.\n\n${issues.map((i) => toHeaderFromIssue(i).join('\n')).join('\n\n')}`,
    MAX_DRAFT, 'cut',
  ),
  link: { label: `triage:${slug}` },
});

/** A skill runs in an interactive session, in its own worktree of `repo`. */
export const toSkillOptions = (skill: string, repo: string): StartTaskOptions => ({ mode: 'interactive', skill, repos: [{ path: repo, primary: true }] });
