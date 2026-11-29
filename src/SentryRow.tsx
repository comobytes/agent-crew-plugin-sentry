import { Button, Checkbox, Tooltip } from 'antd';
import styled from 'styled-components';
import type { SentryCtx, SkillInfo } from './sentry.host';
import { Chip } from '@comobytes/agent-crew-ui/Chip';
import { IssueFlags, LevelBar, Spark, timeAgo } from './SentryBits';
import { SkillDropdown } from './SentrySkillMenu';
import type { SentryIssue, SentryRunState } from './sentry.types';

const Row = styled.div<{ $selected: boolean }>`
  display: grid;
  grid-template-columns: auto auto minmax(0, 1fr) auto auto auto;
  gap: 12px;
  align-items: center;
  padding: 8px 12px;
  border-top: 1px solid ${({ theme }) => theme.token.colorBorderSecondary};
  background: ${({ $selected, theme }) => ($selected ? theme.token.colorFillSecondary : 'transparent')};
  cursor: pointer;
  &:hover { background: ${({ theme }) => theme.token.colorFillTertiary}; }
  @media (max-width: 900px) {
    grid-template-columns: auto auto minmax(0, 1fr);
  }
`;
const Main = styled.div`
  display: grid;
  gap: 2px;
  min-width: 0;
`;
const Line = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: baseline;
  min-width: 0;
`;
const Type = styled.strong`
  word-break: break-word;
`;
const Muted = styled.span`
  color: ${({ theme }) => theme.token.colorTextSecondary};
  font-size: 12px;
  word-break: break-word;
`;
const Counts = styled.div`
  display: grid;
  min-width: 90px;
  color: ${({ theme }) => theme.token.colorTextSecondary};
  font-size: 12px;
  text-align: right;
  @media (max-width: 900px) { display: none; }
`;
const Action = styled.div`
  display: flex;
  justify-content: flex-end;
  min-width: 130px;
`;
const Running = styled.button`
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.token.cyan};
  cursor: pointer;
`;
const Done = styled.a`
  color: ${({ theme }) => theme.token.purple};
`;
const DoneButton = styled(Running)`
  color: ${({ theme }) => theme.token.purple};
`;
const SparkWrap = styled.div`
  @media (max-width: 900px) { display: none; }
`;
const Compact = styled.div`
  display: inline-flex;
`;

/** "TypeError: x is undefined" → the type in bold and the message. */
const toTypeAndMessage = (title: string): { type: string; message: string } => {
  const at = title.indexOf(': ');
  return at > 0 && at < 60 ? { type: title.slice(0, at), message: title.slice(at + 2) } : { type: title, message: '' };
};

type RowActionProps = {
  ctx: SentryCtx;
  issue: SentryIssue;
  run?: SentryRunState;
  skills: SkillInfo[];
  defaultSkill?: string;
  busy: boolean;
  onTask: () => void;
  onSkill: (skill: string) => void;
};

const RowAction = ({ ctx, issue, run, skills, defaultSkill, busy, onTask, onSkill }: RowActionProps) => {
  if (run?.state === 'running') {
    const open = () => ctx.openRun?.(run.id);
    return (
      <Running
        type="button"
        disabled={!ctx.openRun}
        title={run.title}
        onClick={open}
      >● {run.title.slice(0, 24)} →</Running>
    );
  }
  if (run?.state === 'done') {
    const label = `✓ ${run.title.slice(0, 18)}${run.prUrl ? ' · PR' : ''} →`;
    if (run.prUrl) return (
      <Done
        href={run.prUrl}
        target="_blank"
        rel="noreferrer"
      >{label}</Done>
    );
    const open = () => ctx.openRun?.(run.id);
    return (
      <DoneButton
        type="button"
        disabled={!ctx.openRun}
        onClick={open}
      >{label}</DoneButton>
    );
  }
  const canSkill = !!ctx.startTask;
  const main = defaultSkill && canSkill ? () => onSkill(defaultSkill) : onTask;
  const mainLabel = defaultSkill && canSkill ? `▶ ${defaultSkill}` : '▶ task';
  return (
    <Compact>
      <Tooltip title={ctx.newTask || (defaultSkill && canSkill) ? undefined : 'Starting a task needs a newer Agent Crew'}>
        <Button
          size="small"
          loading={busy}
          disabled={!ctx.newTask && !(defaultSkill && canSkill)}
          onClick={main}
        >
          {mainLabel}
        </Button>
      </Tooltip>
      <SkillDropdown
        skills={skills}
        enabled={canSkill}
        onPick={onSkill}
      >
        {({ disabled }) => (
          <Button
            size="small"
            disabled={disabled}
            aria-label={`Run a skill on ${issue.shortId}`}
          >▾</Button>
)}
      </SkillDropdown>
    </Compact>
  );
};

export type SentryRowProps = {
  ctx: SentryCtx;
  issue: SentryIssue;
  selected: boolean;
  checked: boolean;
  run?: SentryRunState;
  skills: SkillInfo[];
  defaultSkill?: string;
  busy: boolean;
  onOpen: () => void;
  onCheck: (checked: boolean) => void;
  onTask: () => void;
  onSkill: (skill: string) => void;
};

/** One error: level bar, what it is, a 24h chart, counts and the action. */
export const SentryRow = ({ ctx, issue, selected, checked, run, skills, defaultSkill, busy, onOpen, onCheck, onTask, onSkill }: SentryRowProps) => {
  const { type, message } = toTypeAndMessage(issue.title);
  return (
    <Row
      $selected={selected}
      onClick={onOpen}
    >
      <Checkbox
        checked={checked}
        aria-label={`Select ${issue.shortId}`}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => onCheck(e.target.checked)}
      />
      <LevelBar $level={issue.level} />
      <Main>
        <Line>
          <Type>{type}</Type>
          {message && <Muted>{message}</Muted>}
        </Line>
        <Line>
          <Muted>{issue.shortId}</Muted>
          {issue.culprit && <Muted>{issue.culprit}</Muted>}
          <IssueFlags issue={issue} />
          {issue.level === 'fatal' && <Chip>fatal</Chip>}
        </Line>
      </Main>
      <SparkWrap><Spark
        values={issue.stats}
        label={`Events over ${issue.statsKey || 'the period'}`}
                 /></SparkWrap>
      <Counts>
        <span>{issue.count.toLocaleString()} events · {issue.userCount.toLocaleString()} users</span>
        <span>{timeAgo(issue.lastSeen)}</span>
      </Counts>
      <Action onClick={(e) => e.stopPropagation()}>
        <RowAction
          ctx={ctx}
          issue={issue}
          run={run}
          skills={skills}
          defaultSkill={defaultSkill}
          busy={busy}
          onTask={onTask}
          onSkill={onSkill}
        />
      </Action>
    </Row>
  );
};
