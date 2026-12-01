import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { toNextCursorFromLink } from './sentry.mappers.js';
import { sentryRepository, toErrorFromResponse } from './sentry.repository.js';
import { stubSentry } from './server.testutil.js';

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });
const conn = { baseUrl: 'https://sentry.io', token: 'sntrys_secret' };

test('the next cursor comes from the Link header, only when results="true"', () => {
  const next = '<https://sentry.io/x/?cursor=0:0:1>; rel="previous"; results="false"; cursor="0:0:1", <https://sentry.io/x/?cursor=0:25:0>; rel="next"; results="true"; cursor="0:25:0"';
  assert.equal(toNextCursorFromLink(next), '0:25:0');
  assert.equal(toNextCursorFromLink(next.replace('results="true"', 'results="false"')), undefined);
  assert.equal(toNextCursorFromLink('<https://x/y>; rel="previous"; results="true"; cursor="0:0:1"'), undefined);
  assert.equal(toNextCursorFromLink('<https://x/y>; rel="next"; results="true"; cursor="a b"'), undefined);
  assert.equal(toNextCursorFromLink(null), undefined);
});

test('a request is a GET with the bearer token and no redirects', async () => {
  const seen: { url: string; init: RequestInit }[] = [];
  globalThis.fetch = (async (u: URL, init: RequestInit) => { seen.push({ url: String(u), init }); return new Response('[]'); }) as typeof fetch;
  await sentryRepository.json(conn, '/api/0/organizations/acme/issues/', { query: 'is:unresolved foo', limit: 25, environment: ['production', 'prod'] });
  assert.equal(seen[0].init.method, 'GET');
  assert.equal(seen[0].init.redirect, 'error');
  assert.deepEqual(seen[0].init.headers, { Authorization: 'Bearer sntrys_secret', Accept: 'application/json', 'User-Agent': 'agent-crew-sentry-plugin' });
  assert.equal(new URL(seen[0].url).searchParams.get('query'), 'is:unresolved foo');
  assert.deepEqual(new URL(seen[0].url).searchParams.getAll('environment'), ['production', 'prod']);
  assert.equal(new URL(seen[0].url).host, 'sentry.io');
});

test('the page cursor is read from the response', async () => {
  stubSentry(() => ({ body: [], headers: { link: '<https://sentry.io/x/>; rel="next"; results="true"; cursor="0:50:0"' } }));
  assert.equal((await sentryRepository.json(conn, '/api/0/organizations/acme/projects/')).nextCursor, '0:50:0');
});

test('only the known read endpoints are requested', async () => {
  const calls = stubSentry(() => ({ body: [] }));
  for (const path of [
    '/api/0/issues/1/comments/', '/api/0/issues/1/hashes/', '/api/0/issues/abc/', '/api/0/projects/a/b/keys/', '/api/0/organizations/a/members/',
    '/api/0/projects/../../x/issues/', '/api/0/projects/a/b/issues/', '/api/0/organizations/', '/api/0/auth-tokens/', '/api/0/organizations/a/shortids/../x/',
  ]) {
    await assert.rejects(sentryRepository.json(conn, path), /Refusing to request/);
  }
  assert.equal(calls.length, 0);
  await sentryRepository.json(conn, '/api/0/issues/1/');
  assert.equal(calls.length, 1);
});

test('each failure becomes a clear message', () => {
  const h = (o: Record<string, string> = {}) => new Headers(o);
  assert.match(toErrorFromResponse(401, h(), 'Invalid token').message, /rejected the token/);
  assert.match(toErrorFromResponse(403, h(), 'You do not have permission').message, /event:read, project:read and org:read scopes \(You do not have permission\)/);
  assert.match(toErrorFromResponse(404, h(), '').message, /Not found/);
  assert.match(toErrorFromResponse(429, h({ 'retry-after': '30' }), '').message, /rate limit reached\. Try again in 30 seconds/);
  assert.match(toErrorFromResponse(429, h(), '').message, /Try again in a minute/);
  assert.match(toErrorFromResponse(500, h(), 'boom').message, /answered 500: boom/);
});

test('a rejected token and a missing scope show up as errors from a real request', async () => {
  stubSentry(() => ({ status: 401, body: { detail: 'Invalid token' } }));
  await assert.rejects(sentryRepository.json(conn, '/api/0/organizations/acme/'), /rejected the token/);
  stubSentry(() => ({ status: 403, body: { detail: 'You do not have permission to perform this action.' } }));
  await assert.rejects(sentryRepository.json(conn, '/api/0/organizations/acme/'), /event:read/);
});

test('a network failure names the host and never contains the token', async () => {
  globalThis.fetch = (async () => { throw new Error('connect failed for Bearer sntrys_secret'); }) as typeof fetch;
  await assert.rejects(sentryRepository.json({ ...conn, baseUrl: 'https://sentry.example.com' }, '/api/0/organizations/acme/'),
    (e: Error) => /Could not reach Sentry at sentry.example.com/.test(e.message) && !e.message.includes('sntrys_secret'));
});

test('a timeout is reported as a timeout', async () => {
  globalThis.fetch = (async () => { throw Object.assign(new Error('timed out'), { name: 'TimeoutError' }); }) as typeof fetch;
  await assert.rejects(sentryRepository.json(conn, '/api/0/organizations/acme/'), /did not answer within 20 seconds \(sentry.io\)/);
});

test('an answer that is not JSON points at the base URL', async () => {
  stubSentry(() => ({ text: '<html>login</html>' }));
  await assert.rejects(sentryRepository.json(conn, '/api/0/organizations/acme/'), /not JSON\). Is the base URL right/);
});

test('the token never appears in an error even if Sentry echoes it', async () => {
  stubSentry(() => ({ status: 500, body: { detail: 'bad token sntrys_secret' } }));
  await assert.rejects(sentryRepository.json(conn, '/api/0/organizations/acme/'), (e: Error) => !e.message.includes('sntrys_secret') && /\*\*\*/.test(e.message));
});
