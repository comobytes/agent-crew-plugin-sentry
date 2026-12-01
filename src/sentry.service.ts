import {
  fromRawEventToEvent, fromRawIssueToIssue, fromRawListToIssues, fromRawListToProjects, toBaseUrlFromInput, toCursorFromInput,
  toEnvironmentsFromInput, toOrganizationFromSetting, toPeriodFromInput, toProjectsFromSetting, toRefFromInput, toRepoMapFromSetting,
  toSearchTextFromInput, toSkillMapFromSetting, toSlugFromInput, toSortFromInput,
} from './sentry.mappers.js';
import type { SentryConn, SentryRepository } from './sentry.repository.js';
import type { SentryEnvironmentsResult, SentryIssue, SentryIssueResult, SentryListResult, SentryProjectsResult, SentryStatus } from './sentry.types.js';

const NO_TOKEN = 'Set your Sentry auth token in Settings → Plugins → Sentry.';
const NO_ORG = 'Set your Sentry organization slug in Settings → Plugins → Sentry.';
const PAGE_SIZE = 25;
const MAX_PROJECT_PAGES = 3;
const MAX_PROJECTS = 50;
/** Without a project filter every project is read; more than this many are cut. */
const MAX_READ_PROJECTS = 20;
const PROJECT_CONCURRENCY = 4;

type Settings = Record<string, string | number | boolean | undefined>;
type Filters = { q: string; period: string; sort: string; environments: string[] };
/** No project or environment (or an empty list) means all of them. */
export type ListOptions = { project?: string | string[]; q?: string; cursor?: string; environment?: string | string[]; period?: string; sort?: string };

const SORTERS: Record<string, (a: SentryIssue, b: SentryIssue) => number> = {
  date: (a, b) => b.lastSeen.localeCompare(a.lastSeen),
  freq: (a, b) => b.count - a.count,
  user: (a, b) => b.userCount - a.userCount,
  new: (a, b) => b.firstSeen.localeCompare(a.firstSeen),
};

/** Runs `fn` over `items` with at most `limit` in flight; results keep the input order. */
async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  const worker = async () => { while (next < items.length) { const i = next++; out[i] = await fn(items[i]); } };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}

/** Reads Sentry issues. `getSettings` is read on every call, so a saved change applies at once. */
export function createSentryService(repo: SentryRepository, getSettings: () => Settings) {
  const conn = (): SentryConn & { org: string } => {
    const token = String(getSettings().token ?? '').trim();
    if (!token) throw new Error(NO_TOKEN);
    const org = toOrganizationFromSetting(getSettings().organization);
    if (!org) throw new Error(NO_ORG);
    return { baseUrl: toBaseUrlFromInput(getSettings().baseUrl), token, org };
  };
  const configuredProjects = () => toProjectsFromSetting(getSettings().defaultProject);

  const orgProjects = async (c: SentryConn & { org: string }): Promise<SentryProjectsResult> => {
    const all = [];
    let cursor: string | undefined;
    for (let page = 0; page < MAX_PROJECT_PAGES; page++) {
      const res = await repo.json(c, `/api/0/organizations/${c.org}/projects/`, cursor ? { cursor } : {});
      all.push(...fromRawListToProjects(res.data));
      if (!res.nextCursor) { cursor = undefined; break; }
      cursor = res.nextCursor;
    }
    all.sort((a, b) => a.name.localeCompare(b.name));
    return { projects: all.slice(0, MAX_PROJECTS), truncated: !!cursor || all.length > MAX_PROJECTS };
  };

  const listOne = async (c: SentryConn & { org: string }, project: string, f: Filters, cursor?: string, limit = PAGE_SIZE) => {
    // The organization endpoint, because the project one filters by only one environment. `statsPeriod` filters the
    // list by time; `groupStatsPeriod` is the period of each issue's chart.
    const res = await repo.json(c, `/api/0/organizations/${c.org}/issues/`, {
      project, query: `is:unresolved${f.q ? ` ${f.q}` : ''}`, limit, statsPeriod: f.period, groupStatsPeriod: f.period, sort: f.sort,
      ...(f.environments.length ? { environment: f.environments } : {}), ...(cursor ? { cursor } : {}),
    });
    return { issues: fromRawListToIssues(res.data), next: res.nextCursor, hits: res.hits };
  };
  const toFilters = (o: ListOptions): Filters => ({
    q: toSearchTextFromInput(o.q), period: toPeriodFromInput(o.period), sort: toSortFromInput(o.sort), environments: toEnvironmentsFromInput(o.environment),
  });

  return {
    /** Never throws: a problem with the setup is reported in `error` so the tab can explain it. */
    status(): SentryStatus {
      let projects: string[] = [];
      let organization = '';
      let baseUrl = '';
      let repos: Record<string, string> = {};
      let skills: Record<string, string> = {};
      try {
        organization = toOrganizationFromSetting(getSettings().organization);
        projects = configuredProjects();
        baseUrl = toBaseUrlFromInput(getSettings().baseUrl);
        repos = toRepoMapFromSetting(getSettings().projectRepos);
        skills = toSkillMapFromSetting(getSettings().projectSkills);
      } catch (e) { return { configured: false, error: (e as Error).message, organization, projects: [] }; }
      if (!String(getSettings().token ?? '').trim()) return { configured: false, error: NO_TOKEN, organization, projects, baseUrl };
      if (!organization) return { configured: false, error: NO_ORG, organization, projects, baseUrl };
      return { configured: true, organization, projects, baseUrl, repos, skills };
    },

    /**
     * The projects to show: the configured ones, or the organization's, each with its unresolved count for the same
     * filters as the list. A count that cannot be read is left out; it never fails the call.
     */
    async projects(o: ListOptions = {}): Promise<SentryProjectsResult> {
      const c = conn();
      const configured = configuredProjects();
      const f = toFilters(o);
      let found: SentryProjectsResult;
      if (configured.length) {
        // The organization list adds names and platforms; without it the slugs still work.
        const org = await orgProjects(c).catch(() => ({ projects: [], truncated: false }));
        found = {
          projects: configured.map((slug) => org.projects.find((p) => p.slug.toLowerCase() === slug.toLowerCase()) ?? { slug, name: slug }),
          truncated: false,
        };
      } else found = await orgProjects(c);
      const counted = await mapLimit(found.projects.slice(0, MAX_READ_PROJECTS), PROJECT_CONCURRENCY, async (p) => {
        try { return { ...p, unresolved: (await listOne(c, p.slug, f, undefined, 1)).hits }; } catch { return p; }
      });
      return { projects: [...counted, ...found.projects.slice(MAX_READ_PROJECTS)], truncated: found.truncated };
    },

    /** The environments of the organization, for the filter. */
    async environments(): Promise<SentryEnvironmentsResult> {
      const res = await repo.json(conn(), `/api/0/organizations/${conn().org}/environments/`);
      const names = Array.isArray(res.data) ? res.data.flatMap((e): string[] => (e && typeof e === 'object' && typeof (e as { name?: unknown }).name === 'string' ? [(e as { name: string }).name] : [])) : [];
      return { environments: [...new Set(names)].sort() };
    },

    /**
     * Unresolved issues of the projects asked for, or of the configured projects (every project when none is set), newest first.
     * A project that fails is reported in `errors`; the others still list. `anyProject` lets the agent tool search a
     * project that is not in the settings.
     */
    async list(o: ListOptions = {}, anyProject = false): Promise<SentryListResult> {
      const c = conn();
      const configured = configuredProjects();
      const f = toFilters(o);
      const cursor = toCursorFromInput(o.cursor);
      let targets = configured;
      let cut = false;
      const asked = [o.project ?? []].flat().filter(Boolean);
      if (asked.length) {
        targets = [...new Set(asked.map((one) => {
          const wanted = toSlugFromInput(one);
          if (!wanted) throw new Error(`"${one}" is not a project slug`);
          const known = configured.find((p) => p.toLowerCase() === wanted.toLowerCase());
          if (configured.length && !known && !anyProject) throw new Error(`${wanted} is not in the project list of the Sentry plugin settings`);
          return known ?? wanted;
        }))].slice(0, MAX_READ_PROJECTS);
      } else if (!targets.length) {
        const all = (await orgProjects(c)).projects.map((p) => p.slug);
        cut = all.length > MAX_READ_PROJECTS;
        targets = all.slice(0, MAX_READ_PROJECTS);
        if (!targets.length) return { issues: [], errors: [], truncated: false, hits: {}, cursors: {} };
      }
      if (targets.length === 1) {
        const r = await listOne(c, targets[0], f, cursor);
        return {
          issues: r.issues, errors: [], nextCursor: r.next, truncated: false,
          hits: r.hits === undefined ? {} : { [targets[0]]: r.hits }, cursors: r.next ? { [targets[0]]: r.next } : {},
        };
      }
      const results = await mapLimit(targets, PROJECT_CONCURRENCY, async (p) => {
        try { return { project: p, error: undefined as string | undefined, ...(await listOne(c, p, f)) }; } catch (e) { return { project: p, issues: [] as SentryIssue[], next: undefined, hits: undefined, error: (e as Error).message }; }
      });
      const issues: SentryIssue[] = [];
      const errors: { project: string; message: string }[] = [];
      const hits: Record<string, number> = {};
      const cursors: Record<string, string> = {};
      let more = cut;
      for (const r of results) {
        if (r.error !== undefined) { errors.push({ project: r.project, message: r.error }); continue; }
        issues.push(...r.issues);
        more ||= !!r.next;
        if (r.hits !== undefined) hits[r.project] = r.hits;
        if (r.next) cursors[r.project] = r.next;
      }
      // The same failure for every project (a rejected token) is one problem, not many.
      if (errors.length && errors.length === results.length) throw new Error(errors[0].message);
      issues.sort(SORTERS[f.sort] ?? SORTERS.date);
      return { issues, errors, truncated: more, hits, cursors };
    },

    /** The issue with its latest event. A failure to load the event is reported without losing the issue. */
    async issue(input: unknown): Promise<SentryIssueResult> {
      const c = conn();
      const ref = toRefFromInput(input, c.baseUrl);
      let id: string;
      if (ref.kind === 'id') id = ref.id;
      else {
        const short = (await repo.json(c, `/api/0/organizations/${c.org}/shortids/${ref.shortId}/`)).data as { groupId?: unknown };
        id = String(short?.groupId ?? '');
        if (!/^\d+$/.test(id)) throw new Error(`Issue ${ref.shortId} was not found`);
      }
      const issue = fromRawIssueToIssue((await repo.json(c, `/api/0/issues/${id}/`)).data);
      try {
        return { issue, event: fromRawEventToEvent((await repo.json(c, `/api/0/issues/${id}/events/latest/`)).data) };
      } catch (e) { return { issue, eventError: (e as Error).message }; }
    },
  };
}
