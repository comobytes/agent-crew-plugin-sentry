import { Tag, Typography } from 'antd';
import type { SentryIssue } from './sentry.types.js';

const LEVEL_COLORS: Record<string, string> = { fatal: 'magenta', error: 'red', warning: 'orange', info: 'blue', debug: 'default', sample: 'default' };

export const LevelTag = ({ level }: { level: string }) => <Tag color={LEVEL_COLORS[level] ?? 'default'} style={{ margin: 0 }}>{level}</Tag>;

/** "3 minutes ago" for an ISO date; the raw text when it is not a date. */
export const timeAgo = (iso: string, now: number = Date.now()): string => {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return iso || 'unknown';
  const s = Math.max(0, Math.round((now - t) / 1000));
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86_400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86_400)}d ago`;
};

export const IssueCounts = ({ issue }: { issue: SentryIssue }) => (
  <Typography.Text type="secondary">
    {issue.count.toLocaleString()} events · {issue.userCount.toLocaleString()} users · last seen {timeAgo(issue.lastSeen)}
  </Typography.Text>
);
