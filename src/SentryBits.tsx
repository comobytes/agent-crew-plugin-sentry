import styled from 'styled-components';
import type { GlobalToken } from 'antd/es/theme/interface';
import { toSparkPoints } from './sentry.view';
import type { SentryIssue } from './sentry.types';

const LEVEL_COLOR = { fatal: 'magenta', error: 'red', warning: 'orange', info: 'blue' } as const;

/** The colour of a level; levels the filter does not list read as muted. */
export const levelColor = (token: GlobalToken, level: string): string => token[LEVEL_COLOR[level as keyof typeof LEVEL_COLOR] ?? 'colorTextTertiary'];

/** The app's filled, tinted chip: 12% of the color as fill, 25% as border. */
const Pill = styled.span<{ $color?: string }>`
  display: inline-block;
  padding: 0 6px;
  border: 1px solid ${({ $color, theme }) => ($color ? `color-mix(in srgb, ${$color} 25%, transparent)` : theme.token.colorBorder)};
  border-radius: var(--ac-radius-chip, 3px);
  background: ${({ $color, theme }) => ($color ? `color-mix(in srgb, ${$color} 12%, transparent)` : theme.token.colorFillTertiary)};
  color: ${({ $color, theme }) => $color ?? theme.token.colorTextSecondary};
  font-size: 11px;
  line-height: 18px;
  white-space: nowrap;
`;

export const Chip = Pill;

type LevelTagProps = { level: string };

export const LevelTag = ({ level }: LevelTagProps) => <LevelPill $level={level}>{level}</LevelPill>;

const LevelPill = styled.span<{ $level: string }>`
  display: inline-block;
  padding: 0 6px;
  border-radius: var(--ac-radius-chip, 3px);
  background: ${({ $level, theme }) => levelColor(theme.token, $level)};
  color: ${({ theme }) => theme.token.colorBgBase};
  font-size: 11px;
  font-weight: 600;
  line-height: 18px;
`;

export const LevelBar = styled.span<{ $level: string }>`
  align-self: stretch;
  width: 3px;
  border-radius: var(--ac-radius-chip, 3px);
  background: ${({ $level, theme }) => levelColor(theme.token, $level)};
`;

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

const Svg = styled.svg`
  flex: none;
  color: ${({ theme }) => theme.token.colorTextTertiary};
`;

/** Events over the period as a small line. */
type SparkProps = { values: number[]; label: string };

export const Spark = ({ values, label }: SparkProps) => {
  const points = toSparkPoints(values, 72, 22);
  return (
    <Svg
      width={72}
      height={22}
      viewBox="0 0 72 22"
      role="img"
      aria-label={label}
    >
      {points ? <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
                /> : <line
                  x1={0}
                  y1={21}
                  x2={72}
                  y2={21}
                  stroke="currentColor"
                  strokeWidth={1}
                     />}
    </Svg>
  );
};

const Muted = styled.span`
  color: ${({ theme }) => theme.token.colorTextSecondary};
`;

type IssueProps = { issue: SentryIssue };

export const IssueCounts = ({ issue }: IssueProps) => (
  <Muted>
    {issue.count.toLocaleString()} events · {issue.userCount.toLocaleString()} users · last seen {timeAgo(issue.lastSeen)}
  </Muted>
);

/** new / regressed / escalating, as the row and the panel show them. */
export const IssueFlags = ({ issue }: IssueProps) => (
  <>
    {issue.isNew && <Chip>new</Chip>}
    {issue.regressed && <Chip>regressed</Chip>}
    {issue.escalating && <Chip>escalating</Chip>}
  </>
);
