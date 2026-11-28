import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rawEvent, rawIssue } from './fixtures.testutil.js';
import {
  fromRawEventToEvent, fromRawIssueToIssue, fromRawListToIssues, toBaseUrlFromInput, toCompactCount, toDraftFromIssue, toProjectsFromSetting,
  toRefFromInput, toSearchTextFromInput, toSkillOptions, toSkillTaskFromIssue, toTextFromIssue, toTriageTaskFromProject,
} from './sentry.mappers.js';

test('the base URL defaults to sentry.io, is HTTPS only and has no credentials', () => {
  assert.equal(toBaseUrlFromInput(''), 'https://sentry.io');
  assert.equal(toBaseUrlFromInput(' https://sentry.example.com/ '), 'https://sentry.example.com');
  assert.equal(toBaseUrlFromInput('http://localhost:9000'), 'http://localhost:9000');
  assert.throws(() => toBaseUrlFromInput('http://sentry.example.com'), /https/);
  assert.throws(() => toBaseUrlFromInput('https://u:p@sentry.io'), /username or password/);
  assert.throws(() => toBaseUrlFromInput('not a url'), /https/);
});

test('project settings are slugs, split on commas and spaces, without duplicates', () => {
  assert.deepEqual(toProjectsFromSetting(' web, api  Web'), ['web', 'api']);
  assert.deepEqual(toProjectsFromSetting(''), []);
  assert.throws(() => toProjectsFromSetting('web, a/b'), /"a\/b" is not a project slug/);
});

test('refs: id, short id, and links on this host or its organization subdomain', () => {
  const base = 'https://sentry.io';
  assert.deepEqual(toRefFromInput('1001', base), { kind: 'id', id: '1001' });
  assert.deepEqual(toRefFromInput('prix-dash-4k2', base), { kind: 'short', shortId: 'PRIX-DASH-4K2' });
  assert.deepEqual(toRefFromInput('https://sentry.io/organizations/acme/issues/1001/events/x/', base), { kind: 'id', id: '1001' });
  assert.deepEqual(toRefFromInput('https://acme.sentry.io/issues/1001/', base), { kind: 'id', id: '1001' });
  assert.throws(() => toRefFromInput('https://notsentry.io/issues/1/', base), /not on sentry.io/);
  assert.throws(() => toRefFromInput('https://sentry.io/organizations/acme/', base), /Enter an issue id/);
  assert.throws(() => toRefFromInput('WEB-1/../x', base), /Enter an issue id/);
});

test('search text loses control characters and is capped', () => {
  assert.equal(toSearchTextFromInput('  a\nb\u0000c '), 'a b c');
  assert.equal(toSearchTextFromInput('x'.repeat(500)).length, 200);
});

test('an issue is read from Sentry JSON; counts arrive as strings', () => {
  const i = fromRawIssueToIssue(rawIssue(2));
  assert.deepEqual([i.id, i.shortId, i.level, i.count, i.userCount, i.project.slug], ['1002', 'WEB-2', 'error', 200, 20, 'web']);
  assert.equal(fromRawIssueToIssue(rawIssue(1, { permalink: 'javascript:alert(1)' })).url, '');
  assert.throws(() => fromRawIssueToIssue({}), /Unexpected response from Sentry \(issue\)/);
  assert.throws(() => fromRawListToIssues({ detail: 'x' }), /issue list/);
});

test('an event keeps exceptions, frames in Sentry order, context and tags', () => {
  const e = fromRawEventToEvent(rawEvent);
  assert.equal(e.eventId, 'abc123');
  assert.deepEqual(e.exceptions[0].frames.map((f) => [f.function, f.line, f.column, f.inApp]), [['render', 9, undefined, false], ['formatRow', 42, 7, true]]);
  assert.equal(e.exceptions[0].frames[1].context[1].text, 'label: r.offer.price.toFixed(2),');
  assert.deepEqual(e.tags[1], { key: 'release', value: 'web@2.41.0' });
  assert.deepEqual(fromRawEventToEvent({ entries: [{ type: 'breadcrumbs' }], tags: 'x' }).exceptions, []);
});

test('counts are compact', () => {
  assert.deepEqual([999, 1000, 1234, 15_000, 2_000_000].map(toCompactCount), ['999', '1k', '1.2k', '15k', '2m']);
});

test('the text without an event says why, and one without a stack trace shows the message', () => {
  const i = fromRawIssueToIssue(rawIssue(1));
  assert.match(toTextFromIssue(i, undefined, 'no events'), /Latest event could not be loaded: no events/);
  assert.match(toTextFromIssue(i, fromRawEventToEvent({ eventID: 'e', message: 'disk full' })), /Message: disk full/);
});

test('the New Task draft has the title, stack trace and link', () => {
  const d = toDraftFromIssue(fromRawIssueToIssue(rawIssue(1)), fromRawEventToEvent(rawEvent));
  assert.equal(d.title, 'WEB-1: TypeError 1');
  assert.deepEqual(d.link, { label: 'WEB-1', url: 'https://sentry.io/organizations/acme/issues/1001/' });
  assert.match(d.problem!, /Investigate and fix/);
  assert.match(d.problem!, /at src\/PriceGrid\.tsx:42:7 in formatRow \[in app\]/);
  assert.match(d.problem!, /Link: https:\/\/sentry\.io\/organizations\/acme\/issues\/1001\//);
});

test('a huge trace is cut', () => {
  const frames = Array.from({ length: 60 }, (_, n) => ({ filename: `f${n}.ts`, function: 'x'.repeat(400), lineNo: n + 1, inApp: true }));
  const e = fromRawEventToEvent({ entries: [{ type: 'exception', data: { values: [{ type: 'E', value: 'v', stacktrace: { frames } }] } }] });
  const text = toDraftFromIssue(fromRawIssueToIssue(rawIssue(1)), e).problem!;
  assert.ok(text.length < 12_100);
  assert.match(text, /… cut$/);
});

test('a skill task has the stack trace and the short ID link, and runs in an interactive session on the repo', () => {
  const t = toSkillTaskFromIssue(fromRawIssueToIssue(rawIssue(1)), fromRawEventToEvent(rawEvent));
  assert.equal(t.link?.label, 'WEB-1');
  assert.match(t.problem!, /^Sentry issue WEB-1:[\s\S]*in formatRow \[in app\]/);
  assert.deepEqual(toSkillOptions('sentry-issue-triage', '/repos/web'), { mode: 'interactive', skill: 'sentry-issue-triage', repos: [{ path: '/repos/web', primary: true }] });
});

test('the triage task lists the loaded issues, says how many there are, and stays under the app\'s limit', () => {
  const issues = [1, 2].map((n) => fromRawIssueToIssue(rawIssue(n)));
  const t = toTriageTaskFromProject('web', issues, 40);
  assert.deepEqual(t.link, { label: 'triage:web' });
  assert.match(t.problem!, /2 of 40 are listed below[\s\S]*WEB-1[\s\S]*WEB-2/);
  const many = Array.from({ length: 200 }, (_, n) => fromRawIssueToIssue(rawIssue(n + 1)));
  assert.ok(toTriageTaskFromProject('web', many, 200).problem!.length < 12_100);
});
