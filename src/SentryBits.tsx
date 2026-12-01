import styled from 'styled-components';
import { Chip, CHIP_TONES, type ChipTone } from '@comobytes/agent-crew-ui/Chip';
import { COLOR, RADIUS } from '@comobytes/agent-crew-ui/theme/tokens';
import { toSparkPoints } from './sentry.view';
import type { SentryIssue } from './sentry.types';

const LEVEL_TONE: Record<string, ChipTone> = { fatal: 'violet', error: 'red', warning: 'amber', info: 'blue' };

export const toLevelTone = (level: string): ChipTone => LEVEL_TONE[level] ?? 'muted';

type LevelTagProps = { level: string };

export const LevelTag = ({ level }: LevelTagProps) => <Chip tone={toLevelTone(level)}>{level}</Chip>;

export const LevelBar = styled.span<{ $level: string }>`
  align-self: stretch;
  width: 3px;
  border-radius: ${RADIUS.chip};
  background: ${({ $level }) => CHIP_TONES[toLevelTone($level)].fg};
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
  color: ${COLOR.muted};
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
  color: ${COLOR.text2};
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
    {issue.isNew && <Chip tone="cyan">new</Chip>}
    {issue.regressed && <Chip tone="amber">regressed</Chip>}
    {issue.escalating && <Chip tone="red">escalating</Chip>}
  </>
);
