import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rawEvent, rawIssue } from './fixtures.testutil.js';
import { createSentryPlugin } from './server.js';
import { fakeRepo, setupPlugin } from './server.testutil.js';

const TOKEN = 'sntrys_SECRET';
const SETTINGS = { token: TOKEN, organization: 'acme' };

const answer = (path: string, query: Record<string, string | number>): unknown => {
  if (path === '/api/0/organizations/acme/projects/') return [{ slug: 'web', name: 'Web' }, { slug: 'api', name: 'API' }];
  if (path === '/api/0/projects/acme/web/issues/') return query.cursor ? [rawIssue(3)] : { data: [rawIssue(1), rawIssue(2)], nextCursor: '0:25:0' };
  if (path === '/api/0/projects/acme/api/issues/') return [rawIssue(4, { project: { slug: 'api', name: 'API' } })];
  if (path === '/api/0/issues/1001/') return rawIssue(1);
  if (path === '/api/0/issues/1001/events/latest/') return rawEvent;
  if (path === '/api/0/organizations/acme/shortids/WEB-1/') return { groupId: '1001' };
  throw new Error(`unexpected ${path}`);
};
const setup = (settings: Record<string, string> = SETTINGS, a: (p: string, q: Record<string, string | number>) => unknown = answer) => {
  const fake = fakeRepo(a);
  return { ...fake, ...setupPlugin(createSentryPlugin(fake.repo), settings) };
};

test('registers the read routes and nothing that writes', () => {
  const { routes, tools } = setup();
  assert.deepEqual(Object.keys(routes).sort(), ['GET /issue', 'GET /issues', 'GET /projects', 'GET /status']);
  assert.deepEqual(Object.keys(tools).sort(), ['get_issue', 'search_issues']);
});

test('/status explains what is missing and never carries the token', async () => {
  assert.deepEqual(await setup({}).call('GET /status'), { configured: false, error: 'Set your Sentry auth token in Settings → Plugins → Sentry.', organization: '', projects: [] });
  assert.match(String(((await setup({ token: TOKEN }).call('GET /status')) as { error: string }).error), /organization slug/);
  assert.match(String(((await setup({ ...SETTINGS, baseUrl: 'ftp://x' }).call('GET /status')) as { error: string }).error), /https/);
  const ok = await setup({ ...SETTINGS, defaultProject: 'web, api' }).call('GET /status');
  assert.deepEqual(ok, { configured: true, organization: 'acme', projects: ['web', 'api'] });
  assert.ok(!JSON.stringify(ok).includes(TOKEN));
});

test('/projects lists the configured projects without a request, else the organization projects', async () => {
  const a = setup({ ...SETTINGS, defaultProject: 'web' });
  assert.deepEqual(await a.call('GET /projects'), { projects: [{ slug: 'web', name: 'web' }], truncated: false });
  assert.equal(a.calls.length, 0);
  const b = setup();
  assert.deepEqual(await b.call('GET /projects'), { projects: [{ slug: 'api', name: 'API' }, { slug: 'web', name: 'Web' }], truncated: false });
});

test('/issues of one project asks for unresolved issues with the token and returns the next cursor', async () => {
  const { call, calls } = setup();
  const out = (await call('GET /issues', 'project=web&q=TypeError')) as { issues: { shortId: string; count: number; userCount: number }[]; nextCursor: string };
  assert.deepEqual(out.issues.map((i) => i.shortId), ['WEB-1', 'WEB-2']);
  assert.deepEqual([out.issues[0].count, out.issues[0].userCount], [100, 10]);
  assert.equal(out.nextCursor, '0:25:0');
  assert.equal(calls[0].path, '/api/0/projects/acme/web/issues/');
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
  assert.deepEqual(calls.filter((c) => c.path.endsWith('/issues/')).map((c) => c.path).sort(), ['/api/0/projects/acme/api/issues/', '/api/0/projects/acme/web/issues/']);
});

test('a project that fails is reported next to the ones that work; the same failure everywhere is one error', async () => {
  const some = setup({ ...SETTINGS, defaultProject: 'web,api' }, (p, q) => { if (p.includes('/api/issues/')) throw new Error('API down'); return answer(p, q); });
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
  assert.equal(calls[0].path, '/api/0/projects/acme/api/issues/');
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
