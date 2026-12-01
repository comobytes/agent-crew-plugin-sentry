import type { SkillInfo } from './sentry.host.js';
import type { SentryIssue } from './sentry.types.js';

export const LEVELS = ['fatal', 'error', 'warning', 'info'] as const;
/** Info is off until asked for. */
export const DEFAULT_LEVELS: string[] = ['fatal', 'error', 'warning'];
export const PERIOD_OPTIONS = ['24h', '14d'] as const;
export const SORT_OPTIONS = [{ value: 'date', label: 'last seen' }, { value: 'freq', label: 'events' }, { value: 'user', label: 'users' }, { value: 'new', label: 'first seen' }];
export const ROWS_SHOWN = 5;

/** Tried in this order when the tab opens: projects name their production environment differently. */
const PRODUCTION_NAMES = ['production', 'prod'];
export const toDefaultEnvironments = (all: string[]): string[] => all.filter((e) => PRODUCTION_NAMES.includes(e.toLowerCase()));

/**
 * The environments of the projects picked (of all the projects when none is), in the order of `all`. All of them while
 * the projects are unknown, or when Sentry did not say which ones a project has: better too many than a missing one.
 */
export const toApplicableEnvironments = (all: string[], projects: { slug: string; environments?: string[] }[], picked: string[]): string[] => {
  const relevant = projects.filter((p) => !picked.length || picked.includes(p.slug));
  if (!relevant.length || relevant.some((p) => !p.environments)) return all;
  const seen = new Set(relevant.flatMap((p) => p.environments ?? []));
  return all.filter((e) => seen.has(e));
};

/** Adds or removes one value of a multi-select filter. */
export const toToggled = (picked: string[], value: string): string[] => (picked.includes(value) ? picked.filter((p) => p !== value) : [...picked, value]);

export const countLevels = (issues: SentryIssue[]): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const i of issues) out[i.level] = (out[i.level] ?? 0) + 1;
  return out;
};

/** A level the filter does not list (debug, sample) follows "info". */
const toFilterLevel = (level: string) => ((LEVELS as readonly string[]).includes(level) ? level : 'info');

/** No level picked means all of them, like the other filters. */
export const filterByLevels = (issues: SentryIssue[], levels: string[]): SentryIssue[] => (levels.length ? issues.filter((i) => levels.includes(toFilterLevel(i.level))) : issues);

export type ProjectGroup = { slug: string; name: string; platform?: string; issues: SentryIssue[] };

/** One group per project, in the order of `order`; projects with no issue are kept only when `keepEmpty`. */
export const groupByProject = (issues: SentryIssue[], order: { slug: string; name: string; platform?: string }[], keepEmpty = false): ProjectGroup[] => {
  const groups = new Map<string, ProjectGroup>();
  for (const p of order) groups.set(p.slug.toLowerCase(), { slug: p.slug, name: p.name, platform: p.platform, issues: [] });
  for (const i of issues) {
    const key = i.project.slug.toLowerCase();
    const g = groups.get(key) ?? { slug: i.project.slug, name: i.project.name, platform: i.project.platform, issues: [] };
    g.issues.push(i);
    groups.set(key, g);
  }
  return [...groups.values()].filter((g) => keepEmpty || g.issues.length);
};

const mentionsSentry = (s: SkillInfo) => /sentry/i.test(`${s.name} ${s.description ?? ''}`);

/** Skills that mention Sentry first; the rest below. `filter` narrows both by name or description. */
export const splitSkills = (skills: SkillInfo[], filter = ''): { suggested: SkillInfo[]; other: SkillInfo[] } => {
  const f = filter.trim().toLowerCase();
  const shown = skills.filter((s) => !f || `${s.name} ${s.description ?? ''}`.toLowerCase().includes(f));
  return { suggested: shown.filter(mentionsSentry), other: shown.filter((s) => !mentionsSentry(s)) };
};

/** The tab shows what went wrong in its own words; this picks which one. */
export type FailureKind = 'token' | 'scope' | 'unreachable' | 'other';
export const toFailureKind = (message: string): FailureKind => {
  if (/rejected the token/i.test(message)) return 'token';
  if (/not allowed to read|scope/i.test(message)) return 'scope';
  if (/could not reach|did not answer/i.test(message)) return 'unreachable';
  return 'other';
};

/** `4,2,9` → `0,24 8,28 …` for an SVG polyline `w`×`h`, the highest value at the top. */
export const toSparkPoints = (values: number[], w: number, h: number): string => {
  if (values.length < 2) return '';
  const max = Math.max(...values, 1);
  const step = w / (values.length - 1);
  return values.map((v, n) => `${+(n * step).toFixed(1)},${+(h - (v / max) * (h - 2) - 1).toFixed(1)}`).join(' ');
};

export const toRepoForProject = (repos: Record<string, string> | undefined, slug: string): string | undefined => repos?.[slug.toLowerCase()];
