import { Checkbox, Space, Tooltip } from 'antd';
import { MoreOutlined, RightCircleOutlined } from '@ant-design/icons';
import styled from 'styled-components';
import { Button } from '@comobytes/agent-crew-ui/Button';
import { Chip } from '@comobytes/agent-crew-ui/Chip';
import { IconButton } from '@comobytes/agent-crew-ui/IconButton';
import { StatusDot } from '@comobytes/agent-crew-ui/StatusDot';
import { COLOR } from '@comobytes/agent-crew-ui/theme/tokens';
import type { SentryCtx, SkillInfo } from './sentry.host';
import { IssueFlags, LevelBar, Spark, timeAgo } from './SentryBits';
import { SkillDropdown } from './SentrySkillMenu';
import type { SentryIssue, SentryRunState } from './sentry.types';

const Row = styled.div<{ $selected: boolean }>`
  display: grid;
  grid-template-columns: auto auto minmax(0, 1fr) auto auto auto;
  gap: 12px;
  align-items: center;
  padding: 8px 12px;
  border-top: 1px solid ${COLOR.line};
  background: ${({ $selected }) => ($selected ? COLOR.panelActive : 'transparent')};
  cursor: pointer;
  &:hover { background: ${({ $selected }) => ($selected ? COLOR.panelActive : COLOR.panelRaised)}; }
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
  color: ${COLOR.muted};
  font-size: 12px;
  word-break: break-word;
`;
const Counts = styled.div`
  display: grid;
  min-width: 90px;
  color: ${COLOR.muted};
  font-size: 12px;
  text-align: right;
  @media (max-width: 900px) { display: none; }
`;
const Action = styled.div`
  display: flex;
  justify-content: flex-end;
  min-width: 130px;
`;
const SparkWrap = styled.div`
  @media (max-width: 900px) { display: none; }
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
      <Button
        kind="text"
        size="small"
        disabled={!ctx.openRun}
        title={run.title}
        onClick={open}
      ><StatusDot tone="running">{run.title.slice(0, 24)} →</StatusDot></Button>
    );
  }
  if (run?.state === 'done') {
    const label = `✓ ${run.title.slice(0, 18)}${run.prUrl ? ' · PR' : ''} →`;
    if (run.prUrl) return (
      <Button
        kind="link"
        size="small"
        href={run.prUrl}
        target="_blank"
        rel="noreferrer"
      >{label}</Button>
    );
    const open = () => ctx.openRun?.(run.id);
    return (
      <Button
        kind="text"
        size="small"
        disabled={!ctx.openRun}
        onClick={open}
      >{label}</Button>
    );
  }
  const canSkill = !!ctx.startTask;
  const main = defaultSkill && canSkill ? () => onSkill(defaultSkill) : onTask;
  const mainLabel = defaultSkill && canSkill ? defaultSkill : 'task';
  return (
    <Space.Compact>
      <Tooltip title={ctx.newTask || (defaultSkill && canSkill) ? undefined : 'Starting a task needs a newer Agent Crew'}>
        <Button
          size="small"
          icon={<RightCircleOutlined />}
          busy={busy}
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
          <IconButton
            size={24}
            disabled={disabled}
            label={`Run a skill on ${issue.shortId}`}
            icon={<MoreOutlined />}
          />
)}
      </SkillDropdown>
    </Space.Compact>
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
          {issue.level === 'fatal' && <Chip tone="violet">fatal</Chip>}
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
