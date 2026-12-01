import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rawEvent, rawIssue } from './fixtures.testutil.js';
import type { SentryQuery } from './sentry.repository.js';
import { createSentryPlugin } from './server.js';
import { fakeRepo, setupPlugin } from './server.testutil.js';

const TOKEN = 'sntrys_SECRET';
const SETTINGS = { token: TOKEN, organization: 'acme' };

const ISSUES = '/api/0/organizations/acme/issues/';
const isIssuesOf = (path: string, query: SentryQuery, project: string) => path === ISSUES && query.project === project;

const answer = (path: string, query: SentryQuery): unknown => {
  if (path === '/api/0/organizations/acme/projects/') return [{ slug: 'web', name: 'Web' }, { slug: 'api', name: 'API' }];
  if (isIssuesOf(path, query, 'web')) return query.cursor ? [rawIssue(3)] : { data: [rawIssue(1), rawIssue(2)], nextCursor: '0:25:0' };
  if (isIssuesOf(path, query, 'api')) return [rawIssue(4, { project: { slug: 'api', name: 'API' } })];
  if (path === '/api/0/issues/1001/') return rawIssue(1);
  if (path === '/api/0/issues/1001/events/latest/') return rawEvent;
  if (path === '/api/0/organizations/acme/shortids/WEB-1/') return { groupId: '1001' };
  throw new Error(`unexpected ${path}`);
};
const setup = (settings: Record<string, string> = SETTINGS, a: (p: string, q: SentryQuery) => unknown = answer) => {
  const fake = fakeRepo(a);
  return { ...fake, ...setupPlugin(createSentryPlugin(fake.repo), settings) };
};

test('registers the read routes and nothing that writes', () => {
  const { routes, tools } = setup();
  assert.deepEqual(Object.keys(routes).sort(), ['GET /environments', 'GET /issue', 'GET /issues', 'GET /projects', 'GET /runs', 'GET /status']);
  assert.deepEqual(Object.keys(tools).sort(), ['get_issue', 'search_issues']);
});

test('/status explains what is missing and never carries the token', async () => {
  assert.deepEqual(await setup({}).call('GET /status'), { configured: false, error: 'Set your Sentry auth token in Settings → Plugins → Sentry.', organization: '', projects: [], baseUrl: 'https://sentry.io' });
  assert.match(String(((await setup({ token: TOKEN }).call('GET /status')) as { error: string }).error), /organization slug/);
  assert.match(String(((await setup({ ...SETTINGS, baseUrl: 'ftp://x' }).call('GET /status')) as { error: string }).error), /https/);
  const ok = await setup({ ...SETTINGS, defaultProject: 'web, api' }).call('GET /status');
  assert.deepEqual(ok, { configured: true, organization: 'acme', projects: ['web', 'api'], baseUrl: 'https://sentry.io', repos: {}, skills: {} });
  const mapped = await setup({ ...SETTINGS, projectRepos: 'Web=/Users/me/web', projectSkills: 'web=sentry-issue-triage' }).call('GET /status') as { repos: unknown; skills: unknown };
  assert.deepEqual([mapped.repos, mapped.skills], [{ web: '/Users/me/web' }, { web: 'sentry-issue-triage' }]);
  assert.ok(!JSON.stringify(ok).includes(TOKEN));
});

test('/projects adds the unresolved count of each project for the same filters', async () => {
  const withHits = (path: string, q: SentryQuery): unknown => {
    if (isIssuesOf(path, q, 'web')) return { data: [], hits: 12 };
    if (isIssuesOf(path, q, 'api')) throw new Error('boom');
    return answer(path, q);
  };
  const a = setup({ ...SETTINGS, defaultProject: 'web' }, withHits);
  assert.deepEqual(await a.call('GET /projects', 'environment=production&period=14d'), { projects: [{ slug: 'web', name: 'Web', unresolved: 12 }], truncated: false });
  const last = a.calls.at(-1)!;
  assert.deepEqual([last.query.limit, last.query.environment, last.query.statsPeriod], [1, ['production'], '14d']);
  // A count that cannot be read never fails the list.
  const b = setup(SETTINGS, withHits);
  assert.deepEqual(await b.call('GET /projects'), { projects: [{ slug: 'api', name: 'API' }, { slug: 'web', name: 'Web', unresolved: 12 }], truncated: false });
});

test('/projects says which environments each project has, when Sentry does', async () => {
  const { call } = setup(SETTINGS, (path, q) => (path === '/api/0/organizations/acme/projects/'
    ? [{ slug: 'web', name: 'Web', environments: ['production', 7] }, { slug: 'api', name: 'API' }] : answer(path, q)));
  const out = await call('GET /projects') as { projects: { slug: string; environments?: string[] }[] };
  assert.deepEqual(out.projects.map((p) => [p.slug, p.environments]), [['api', undefined], ['web', ['production']]]);
});

test('/environments lists the organization environments once each', async () => {
  const { call } = setup(SETTINGS, (path) => (path === '/api/0/organizations/acme/environments/' ? [{ name: 'staging' }, { name: 'production' }, { name: 'staging' }, 7] : answer(path, {})));
  assert.deepEqual(await call('GET /environments'), { environments: ['production', 'staging'] });
});

test('/issues passes environment, period and sort, and reports hits and cursors per project', async () => {
  const { call, calls } = setup(SETTINGS, (path, q) => (isIssuesOf(path, q, 'web')
    ? { data: [rawIssue(1), rawIssue(2)], nextCursor: '0:25:0', hits: 40 } : answer(path, q)));
  const out = await call('GET /issues', 'q=boom&environment=production&period=14d&sort=freq') as { issues: { shortId: string }[]; hits: Record<string, number>; cursors: Record<string, string> };
  const web = calls.find((c) => c.query.project === 'web')!;
  assert.deepEqual([web.query.environment, web.query.statsPeriod, web.query.sort, web.query.query], [['production'], '14d', 'freq', 'is:unresolved boom']);
  assert.deepEqual([out.hits, out.cursors], [{ web: 40 }, { web: '0:25:0' }]);
  // freq sort: WEB-4 (api) has 400 events, WEB-2 200, WEB-1 100.
  assert.deepEqual(out.issues.map((i) => i.shortId), ['WEB-4', 'WEB-2', 'WEB-1']);
  const odd = await call('GET /issues', 'period=forever&sort=nope') as unknown;
  assert.ok(odd);
  assert.equal(calls.at(-1)!.query.statsPeriod, '24h');
  await assert.rejects(async () => call('GET /issues', 'environment=a%26b'), /not an environment/);
});

test('/issues takes several projects and environments', async () => {
  const { call, calls } = setup({ ...SETTINGS, defaultProject: 'web, api, worker' });
  await call('GET /issues', 'project=web&project=api&environment=production&environment=prod');
  assert.deepEqual(calls.map((c) => c.query.project).sort(), ['api', 'web']);
  assert.deepEqual(calls.map((c) => c.query.environment), [['production', 'prod'], ['production', 'prod']]);
  await assert.rejects(async () => call('GET /issues', 'project=web&project=other'), /not in the project list/);
  await assert.rejects(async () => call('GET /issues', 'environment=prod&environment=a%26b'), /not an environment/);
});

test('/runs maps runs to rows by link label: running beats done, failed runs do not block a new start', async () => {
  const run = (id: string, status: string, label: string, prUrl?: string) => ({ id, title: id, status, prUrl, links: [{ label }] });
  const { call } = setupPlugin(createSentryPlugin(fakeRepo(answer).repo), SETTINGS, [
    run('r1', 'done', 'WEB-1', 'https://github.com/o/r/pull/1'), run('r2', 'running', 'WEB-1'), run('r3', 'failed', 'WEB-2'), run('r4', 'awaiting_approval', 'triage:web'),
  ]);
  const out = await call('GET /runs') as { runs: Record<string, { id: string; state: string }> };
  assert.deepEqual(Object.keys(out.runs).sort(), ['WEB-1', 'triage:web']);
  assert.deepEqual([out.runs['WEB-1'].id, out.runs['WEB-1'].state, out.runs['triage:web'].state], ['r2', 'running', 'running']);
});

test('validateSettings refuses a repository that is not an absolute path and a bad skill name', async () => {
  const plugin = createSentryPlugin(fakeRepo(answer).repo);
  await assert.rejects(async () => plugin.validateSettings!({ projectRepos: 'web=src/web' }), /absolute path/);
  await assert.rejects(async () => plugin.validateSettings!({ projectSkills: 'web=bad skill!' }), /not a skill name/);
  await assert.rejects(async () => plugin.validateSettings!({ projectRepos: 'nonsense' }), /project → repository pair/);
  await plugin.validateSettings!({ projectRepos: 'web=/a/b, api=~/api', projectSkills: 'web=sentry-issue-triage' });
});

test('/issues of one project asks for unresolved issues with the token and returns the next cursor', async () => {
  const { call, calls } = setup();
  const out = (await call('GET /issues', 'project=web&q=TypeError')) as { issues: { shortId: string; count: number; userCount: number }[]; nextCursor: string };
  assert.deepEqual(out.issues.map((i) => i.shortId), ['WEB-1', 'WEB-2']);
  assert.deepEqual([out.issues[0].count, out.issues[0].userCount], [100, 10]);
  assert.equal(out.nextCursor, '0:25:0');
  assert.deepEqual([calls[0].path, calls[0].query.project, calls[0].query.groupStatsPeriod], [ISSUES, 'web', '24h']);
  assert.equal(calls[0].query.query, 'is:unresolved TypeError');
  assert.equal(calls[0].conn.token, TOKEN);
  assert.equal(calls[0].conn.baseUrl, 'https://sentry.io');
  const next = (await call('GET /issues', 'project=web&cursor=0:25:0')) as { issues: { shortId: string }[] };
  assert.deepEqual(next.issues.map((i) => i.shortId), ['WEB-3']);
  assert.equal(calls[1].query.cursor, '0:25:0');
});

test('/issues without a project reads every project, newest first', async () => {
  const { call, calls } = setup();
  const out = (await call('GET /issues')) as { issues: { shortId: string }[]; errors: unknown[]; truncated: boolean };
  assert.deepEqual(out.issues.map((i) => i.shortId), ['WEB-4', 'WEB-2', 'WEB-1']);
  assert.deepEqual(out.errors, []);
  assert.equal(out.truncated, true); // web has a next page
  assert.deepEqual(calls.filter((c) => c.path === ISSUES).map((c) => c.query.project).sort(), ['api', 'web']);
});

test('a project that fails is reported next to the ones that work; the same failure everywhere is one error', async () => {
  const some = setup({ ...SETTINGS, defaultProject: 'web,api' }, (p, q) => { if (isIssuesOf(p, q, 'api')) throw new Error('API down'); return answer(p, q); });
  const out = (await some.call('GET /issues')) as { issues: unknown[]; errors: { project: string; message: string }[] };
  assert.equal(out.issues.length, 2);
  assert.deepEqual(out.errors, [{ project: 'api', message: 'API down' }]);
  const all = setup({ ...SETTINGS, defaultProject: 'web,api' }, () => { throw new Error('Sentry rejected the token'); });
  await assert.rejects(Promise.resolve(all.call('GET /issues')), /rejected the token/);
});

test('only configured projects can be asked for by the tab; slugs and cursors are validated', async () => {
  const { call, calls } = setup({ ...SETTINGS, defaultProject: 'web' });
  await assert.rejects(Promise.resolve(call('GET /issues', 'project=api')), /not in the project list/);
  await assert.rejects(Promise.resolve(call('GET /issues', 'project=../../x')), /not a project slug/);
  await assert.rejects(Promise.resolve(call('GET /issues', 'project=web&cursor=a"b')), /Invalid page cursor/);
  assert.equal(calls.length, 0);
});

test('an unset token or organization is an error, not a request', async () => {
  const a = setup({ organization: 'acme' });
  await assert.rejects(Promise.resolve(a.call('GET /issues')), /auth token/);
  await assert.rejects(Promise.resolve(setup({ token: TOKEN }).call('GET /issues')), /organization slug/);
  assert.equal(a.calls.length, 0);
});

test('/issue returns the issue with the latest event: stack trace and tags', async () => {
  const { call } = setup();
  const out = (await call('GET /issue', 'ref=1001')) as { issue: { shortId: string }; event: { exceptions: { frames: { function: string }[] }[]; tags: { key: string }[] } };
  assert.equal(out.issue.shortId, 'WEB-1');
  assert.deepEqual(out.event.exceptions[0].frames.map((f) => f.function), ['render', 'formatRow']);
  assert.deepEqual(out.event.tags.map((t) => t.key), ['environment', 'release']);
});

test('/issue accepts a short id and a link, and rejects a link to another host', async () => {
  const { call, calls } = setup();
  assert.equal(((await call('GET /issue', 'ref=web-1')) as { issue: { id: string } }).issue.id, '1001');
  assert.equal(calls[0].path, '/api/0/organizations/acme/shortids/WEB-1/');
  assert.equal(((await call('GET /issue', `ref=${encodeURIComponent('https://acme.sentry.io/issues/1001/?project=7')}`)) as { issue: { id: string } }).issue.id, '1001');
  await assert.rejects(Promise.resolve(call('GET /issue', `ref=${encodeURIComponent('https://evil.example/issues/1001/')}`)), /not on sentry.io/);
  await assert.rejects(Promise.resolve(call('GET /issue', 'ref=nonsense words')), /Enter an issue id/);
});

test('a failing event keeps the issue and says why', async () => {
  const { call } = setup(SETTINGS, (p, q) => { if (p.endsWith('/events/latest/')) throw new Error('no events'); return answer(p, q); });
  const out = (await call('GET /issue', 'ref=1001')) as { issue: { shortId: string }; event?: unknown; eventError: string };
  assert.equal(out.issue.shortId, 'WEB-1');
  assert.equal(out.event, undefined);
  assert.equal(out.eventError, 'no events');
});

test('search_issues lists unresolved issues for agents, in any project of the organization', async () => {
  const { tools, calls } = setup({ ...SETTINGS, defaultProject: 'web' });
  const text = (await tools.search_issues.handler({ query: 'TypeError', project: 'api' })) as string;
  assert.match(text, /WEB-4 \[error\] TypeError 4 · api ·/);
  assert.deepEqual([calls[0].path, calls[0].query.project, calls[0].query.statsPeriod], [ISSUES, 'api', '14d']);
  const web = (await tools.search_issues.handler({})) as string;
  assert.match(web, /more results/);
  const none = setup(SETTINGS, () => []);
  assert.equal(await none.tools.search_issues.handler({ project: 'web' }), 'No unresolved issues found.');
});

test('get_issue gives agents the stack trace innermost first, with source context and tags', async () => {
  const text = (await setup().tools.get_issue.handler({ ref: 'WEB-1' })) as string;
  assert.match(text, /^Sentry issue WEB-1: TypeError 1\n/);
  assert.match(text, /Link: https:\/\/sentry.io\/organizations\/acme\/issues\/1001\//);
  assert.ok(text.indexOf('at src/PriceGrid.tsx:42:7 in formatRow [in app]') < text.indexOf('at node_modules/react-dom/index.js:9 in render'));
  assert.match(text, /> 42 \| label: r\.offer\.price\.toFixed\(2\),/);
  assert.ok(!text.includes('far away'));
  assert.match(text, /Tags: environment=production, release=web@2\.41\.0/);
  assert.ok(!text.includes(TOKEN));
});

test('validateSettings checks the organization with the token, and refuses bad values before any request', async () => {
  const fake = fakeRepo(() => ({}));
  const plugin = createSentryPlugin(fake.repo);
  await plugin.validateSettings!({ token: TOKEN, organization: 'acme', baseUrl: 'https://sentry.io' });
  assert.equal(fake.calls[0].path, '/api/0/organizations/acme/');
  await assert.rejects(async () => plugin.validateSettings!({ token: TOKEN, baseUrl: 'https://sentry.io' }), /organization slug/);
  await assert.rejects(async () => plugin.validateSettings!({ baseUrl: 'http://sentry.io' }), /https/);
  await assert.rejects(async () => plugin.validateSettings!({ organization: 'a b' }), /not an organization slug/);
  await assert.rejects(async () => plugin.validateSettings!({ defaultProject: 'web, a/b' }), /not a project slug/);
  const n = fake.calls.length;
  await plugin.validateSettings!({ organization: 'acme' }); // no token yet: nothing to check
  assert.equal(fake.calls.length, n);
  const bad = createSentryPlugin(fakeRepo(() => { throw new Error('Sentry rejected the token'); }).repo);
  await assert.rejects(async () => bad.validateSettings!({ token: TOKEN, organization: 'acme' }), /^Error: Sentry: Sentry rejected the token/);
});

test('plugin.json declares the token as the only auth method', async () => {
  const { readFileSync } = await import('node:fs');
  const m = JSON.parse(readFileSync(new URL('../plugin.json', import.meta.url), 'utf8')) as { auth: { kind: string; setting: string; scopes: string[] }[]; settings: { key: string; type: string }[] };
  assert.deepEqual(m.auth.map((a) => [a.kind, a.setting, a.scopes.join()]), [['key', 'token', 'event:read,project:read,org:read']]);
  assert.equal(m.settings.find((s) => s.key === 'token')?.type, 'secret');
});

test('checkAuth reads the organization and projects with the token and names the problem', async () => {
  const fake = fakeRepo(() => ({}));
  const plugin = createSentryPlugin(fake.repo);
  setupPlugin(plugin, SETTINGS);
  assert.equal((await plugin.checkAuth?.({ kind: 'key' }))?.state, 'ok');
  assert.deepEqual(fake.calls.map((c) => c.path), ['/api/0/organizations/acme/', '/api/0/organizations/acme/projects/']);
  setupPlugin(plugin, { organization: 'acme' });
  assert.equal((await plugin.checkAuth?.({ kind: 'key' }))?.reason, 'not-set');
  setupPlugin(plugin, { token: TOKEN });
  assert.equal((await plugin.checkAuth?.({ kind: 'key' }))?.reason, 'not-configured');
  const denied = createSentryPlugin(fakeRepo(() => { throw new Error('The token is not allowed to read this. It needs the event:read scopes.'); }).repo);
  setupPlugin(denied, SETTINGS);
  const r = await denied.checkAuth?.({ kind: 'key' });
  assert.deepEqual([r?.reason, r?.title], ['rejected', 'The token is missing a scope']);
  const down = createSentryPlugin(fakeRepo(() => { throw new Error('Could not reach Sentry'); }).repo);
  setupPlugin(down, SETTINGS);
  assert.equal((await down.checkAuth?.({ kind: 'key' }))?.reason, 'error');
});
