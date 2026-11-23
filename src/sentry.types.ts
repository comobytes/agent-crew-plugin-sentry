export type SentryProject = { slug: string; name: string };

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
export type SentryException = { type: string; value: string; frames: SentryFrame[] };
export type SentryTag = { key: string; value: string };

export type SentryEvent = {
  eventId: string;
  dateCreated: string;
  title: string;
  message: string;
  platform: string;
  exceptions: SentryException[];
  tags: SentryTag[];
};

export type SentryRef = { kind: 'id'; id: string } | { kind: 'short'; shortId: string };

export type SentryStatus = { configured: boolean; error?: string; organization: string; projects: string[] };
export type SentryProjectsResult = { projects: SentryProject[]; truncated: boolean };
export type SentryListResult = {
  issues: SentryIssue[];
  errors: { project: string; message: string }[];
  /** Only for a single project: pass it back as `cursor` for the next page. */
  nextCursor?: string;
  /** Several projects were asked and some have more, or there were more projects than are read. */
  truncated: boolean;
};
export type SentryIssueResult = { issue: SentryIssue; event?: SentryEvent; eventError?: string };
