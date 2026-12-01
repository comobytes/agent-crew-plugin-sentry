import { definePlugin } from '@comobytes/agent-crew-sdk';
import {
  fromRunsToRunStates, toBaseUrlFromInput, toLineFromIssue, toOrganizationFromSetting, toProjectsFromSetting, toRepoMapFromSetting,
  toSkillMapFromSetting, toTextFromIssue,
} from './sentry.mappers.js';
import { sentryRepository, type SentryRepository } from './sentry.repository.js';
import { createSentryService } from './sentry.service.js';

const toFilters = (q: URLSearchParams) => ({
  q: toQueryString(q.get('q')), environment: q.getAll('environment'), period: toQueryString(q.get('period')), sort: toQueryString(q.get('sort')),
});

const toQueryString = (v: unknown): string | undefined => (v === undefined || v === null || v === '' ? undefined : String(v));

/** The plugin over a repository, so tests can stub Sentry. */
export const createSentryPlugin = (repo: SentryRepository) => {
  let getSettings: () => Record<string, string | number | boolean | undefined> = () => ({});
  return definePlugin({
    setup(ctx) {
      getSettings = () => ctx.settings.get();
      const sentry = createSentryService(repo, () => ctx.settings.get());

      ctx.router
        .get('/status', () => sentry.status())
        .get('/projects', (req) => sentry.projects(toFilters(req.query)))
        .get('/environments', () => sentry.environments())
        .get('/issues', (req) => sentry.list({
          project: req.query.getAll('project'), cursor: toQueryString(req.query.get('cursor')), ...toFilters(req.query),
        }))
        .get('/issue', (req) => sentry.issue(req.query.get('ref')))
      // What was started from each issue (by the link label), so a row shows running / done and nothing starts twice.
        .get('/runs', () => ({ runs: fromRunsToRunStates(ctx.runs.list()) }));

      // Tell the open tab when a run changes, so rows update without polling.
      const stopWatching = ctx.runs.onStatus(() => ctx.emit('runs-changed'));

      ctx.agentTools.add(
        {
          name: 'search_issues',
          description: 'Search unresolved Sentry issues (production errors). Use it to find errors related to the task. Searches errors seen in the last 14 days, in the projects set in the plugin settings unless you pass project. The query uses Sentry search syntax, e.g. "TypeError", "level:fatal" or "release:1.2.3".',
          input: {
            query: { type: 'string', description: 'Words or Sentry search filters; empty lists the most recently seen', optional: true },
            project: { type: 'string', description: 'Project slug to search instead of the configured ones', optional: true },
          },
          handler: async (args) => {
            const r = await sentry.list({ project: toQueryString(args.project), q: toQueryString(args.query), period: '14d' }, true);
            const lines = r.issues.map(toLineFromIssue);
            if (r.errors.length) lines.push('', ...r.errors.map((e) => `Could not read ${e.project}: ${e.message}`));
            if (r.nextCursor || r.truncated) lines.push('', 'There are more results; narrow the query or pass a project.');
            return lines.length ? lines.join('\n') : 'No unresolved issues found.';
          },
        },
        {
          name: 'get_issue',
          description: 'Read one Sentry issue with its latest event: stack trace (most recent call first) and tags. Use it when the task mentions a Sentry issue such as WEB-4K2 or a Sentry link.',
          input: { ref: { type: 'string', description: 'Issue id, short id like WEB-4K2, or the issue URL' } },
          handler: async (args) => {
            const r = await sentry.issue(args.ref);
            return toTextFromIssue(r.issue, r.event, r.eventError);
          },
        },
      );
      return stopWatching;
    },

    /** The one method is the auth token: read the organization (org:read) and its projects (project:read). */
    async checkAuth() {
      const values = getSettings();
      const token = String(values.token ?? '').trim();
      if (!token) return { state: 'off', title: 'No auth token set', detail: 'Create a token with the event:read, project:read and org:read scopes and set it in Settings → Plugins → Sentry.', reason: 'not-set' };
      let baseUrl: string;
      let organization: string | undefined;
      try { baseUrl = toBaseUrlFromInput(values.baseUrl); organization = toOrganizationFromSetting(values.organization); } catch (e) {
        return { state: 'error', title: (e as Error).message, reason: 'not-configured' };
      }
      const host = new URL(baseUrl).host;
      if (!organization) return { state: 'warn', title: 'Organization slug missing', detail: 'Set the organization slug in Settings → Plugins → Sentry to test the token.', host, reason: 'not-configured' };
      try {
        await repo.json({ baseUrl, token }, `/api/0/organizations/${organization}/`);
        await repo.json({ baseUrl, token }, `/api/0/organizations/${organization}/projects/`);
      } catch (e) {
        const message = (e as Error).message;
        const rejected = /rejected the token|not allowed to read/.test(message);
        return { state: 'error', title: /not allowed/.test(message) ? 'The token is missing a scope' : rejected ? 'Sentry rejected the token' : 'Sentry could not be reached', detail: message, host, reason: rejected ? 'rejected' : 'error' };
      }
      return { state: 'ok', title: `Token accepted for ${organization}`, host, reason: 'ok' };
    },

    async validateSettings(values) {
      toBaseUrlFromInput(values.baseUrl);
      const organization = toOrganizationFromSetting(values.organization);
      toProjectsFromSetting(values.defaultProject);
      toRepoMapFromSetting(values.projectRepos);
      toSkillMapFromSetting(values.projectSkills);
      const token = String(values.token ?? '').trim();
      if (!token) return;
      if (!organization) throw new Error('Sentry: set the organization slug together with the token');
      try {
        await repo.json({ baseUrl: toBaseUrlFromInput(values.baseUrl), token }, `/api/0/organizations/${organization}/`);
      } catch (e) { throw new Error(`Sentry: ${(e as Error).message}`); }
    },
  });
};

export default createSentryPlugin(sentryRepository);
