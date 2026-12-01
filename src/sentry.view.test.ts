import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rawIssue } from './fixtures.testutil.js';
import { fromRawIssueToIssue } from './sentry.mappers.js';
import { countLevels, DEFAULT_LEVELS, filterByLevels, groupByProject, splitSkills, toFailureKind, toSparkPoints, toApplicableEnvironments, toDefaultEnvironments, toToggled } from './sentry.view.js';

const issues = [
  fromRawIssueToIssue(rawIssue(1, { level: 'fatal' })),
  fromRawIssueToIssue(rawIssue(2, { level: 'info' })),
  fromRawIssueToIssue(rawIssue(3, { level: 'debug', project: { slug: 'api', name: 'API' } })),
  fromRawIssueToIssue(rawIssue(4, { project: { slug: 'api', name: 'API' } })),
];

test('levels: counts, and info (with debug) is off by default', () => {
  assert.deepEqual(countLevels(issues), { fatal: 1, info: 1, debug: 1, error: 1 });
  assert.deepEqual(filterByLevels(issues, DEFAULT_LEVELS).map((i) => i.shortId), ['WEB-1', 'WEB-4']);
  assert.deepEqual(filterByLevels(issues, ['info']).map((i) => i.shortId), ['WEB-2', 'WEB-3']);
  assert.deepEqual(filterByLevels(issues, []), issues);
});

test('groupByProject follows the project order and drops empty projects unless asked', () => {
  const order = [{ slug: 'api', name: 'API' }, { slug: 'web', name: 'Web' }, { slug: 'ops', name: 'Ops' }];
  assert.deepEqual(groupByProject(issues, order).map((g) => [g.slug, g.issues.length]), [['api', 2], ['web', 2]]);
  assert.deepEqual(groupByProject([], order, true).map((g) => g.slug), ['api', 'web', 'ops']);
  assert.deepEqual(groupByProject(issues, []).map((g) => g.slug), ['web', 'api']);
});

test('splitSkills puts skills that mention Sentry first and filters by name or description', () => {
  const skills = [{ name: 'lint-fix' }, { name: 'sentry-issue-triage' }, { name: 'daily', description: 'Triage Sentry errors' }];
  assert.deepEqual(splitSkills(skills).suggested.map((s) => s.name), ['sentry-issue-triage', 'daily']);
  assert.deepEqual(splitSkills(skills, 'LINT').other.map((s) => s.name), ['lint-fix']);
  assert.deepEqual(splitSkills(skills, 'LINT').suggested, []);
});

test('toFailureKind tells the three Sentry problems apart', () => {
  assert.equal(toFailureKind('Sentry rejected the token (invalid, expired or revoked). Check it'), 'token');
  assert.equal(toFailureKind('The token is not allowed to read this. It needs the event:read scope'), 'scope');
  assert.equal(toFailureKind('Could not reach Sentry at sentry.io: ENOTFOUND'), 'unreachable');
  assert.equal(toFailureKind('Sentry answered 500'), 'other');
});

test('toSparkPoints scales to the box, highest value at the top; fewer than two values draw nothing', () => {
  assert.equal(toSparkPoints([1], 10, 10), '');
  assert.equal(toSparkPoints([0, 4, 2], 20, 11), '0,10 10,1 20,5.5');
});

test('the tab starts on every environment that means production, however it is named', () => {
  assert.deepEqual(toDefaultEnvironments(['prod', 'Production', 'staging', 'preprod']), ['prod', 'Production']);
  assert.deepEqual(toDefaultEnvironments(['staging']), []);
});

test('a filter value is added or removed', () => {
  assert.deepEqual(toToggled(['a'], 'b'), ['a', 'b']);
  assert.deepEqual(toToggled(['a', 'b'], 'a'), ['b']);
});

test('only the environments of the picked projects are offered', () => {
  const all = ['prod', 'production', 'qa', 'staging'];
  const projects = [{ slug: 'web', environments: ['production', 'staging'] }, { slug: 'api', environments: ['prod'] }];
  assert.deepEqual(toApplicableEnvironments(all, projects, ['api']), ['prod']);
  assert.deepEqual(toApplicableEnvironments(all, projects, []), ['prod', 'production', 'staging']);
  assert.deepEqual(toApplicableEnvironments(all, [], []), all);
  assert.deepEqual(toApplicableEnvironments(all, [...projects, { slug: 'old' }], []), all);
  assert.deepEqual(toApplicableEnvironments(all, [...projects, { slug: 'old' }], ['web']), ['production', 'staging']);
});
