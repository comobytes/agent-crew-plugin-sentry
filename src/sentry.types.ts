/** `platform` and `unresolved` are only known when the organization's project list was read. */
/** `environments` are the ones seen in the project's events; it is missing when Sentry did not say. */
export type SentryProject = { slug: string; name: string; platform?: string; environments?: string[]; unresolved?: number };

/** One issue (a group of events), as the tab shows it. `id` is Sentry's numeric id, `shortId` e.g. WEB-4K2. */
export type SentryIssue = {
  id: string;
  shortId: string;
  title: string;
  culprit: string;
  level: string;
  status: string;
  count: number;
  userCount: number;
  firstSeen: string;
  lastSeen: string;
  url: string;
  project: SentryProject;
  /** Event counts over `statsKey` (e.g. "24h"), oldest first. Empty when Sentry sent none. */
  stats: number[];
  statsKey: string;
  isNew: boolean;
  regressed: boolean;
  escalating: boolean;
};

export type SentryFrame = {
  filename: string;
  function: string;
  line?: number;
  column?: number;
  inApp: boolean;
  /** Source lines around `line`, when Sentry has them. */
  context: { line: number; text: string }[];
};

/** Frames are in Sentry's order: the innermost call (where it failed) is last. */
export type SentryException = { type: string; value: string; frames: SentryFrame[]; handled?: boolean };
export type SentryCrumb = { timestamp: string; category: string; message: string; level: string };
export type SentryTag = { key: string; value: string };

export type SentryEvent = {
  eventId: string;
  dateCreated: string;
  title: string;
  message: string;
  platform: string;
  exceptions: SentryException[];
  tags: SentryTag[];
  breadcrumbs: SentryCrumb[];
};

export type SentryRef = { kind: 'id'; id: string } | { kind: 'short'; shortId: string };

export type SentryStatus = {
  configured: boolean;
  error?: string;
  organization: string;
  projects: string[];
  baseUrl?: string;
  /** Project slug (lower case) → repository path / default skill, from the plugin settings. */
  repos?: Record<string, string>;
  skills?: Record<string, string>;
};
export type SentryProjectsResult = { projects: SentryProject[]; truncated: boolean };
export type SentryEnvironmentsResult = { environments: string[] };
export type SentryListResult = {
  issues: SentryIssue[];
  errors: { project: string; message: string }[];
  /** Only for a single project: pass it back as `cursor` for the next page. */
  nextCursor?: string;
  /** Several projects were asked and some have more, or there were more projects than are read. */
  truncated: boolean;
  /** Unresolved issues per project slug for the same filters (`X-Hits`), and the next page cursor of each project that has one. */
  hits: Record<string, number>;
  cursors: Record<string, string>;
};
export type SentryIssueResult = { issue: SentryIssue; event?: SentryEvent; eventError?: string };

/** What a row shows about the work already started from it. */
export type SentryRunState = { id: string; title: string; status: string; state: 'running' | 'done'; prUrl?: string };
export type SentryRunsResult = { runs: Record<string, SentryRunState> };
