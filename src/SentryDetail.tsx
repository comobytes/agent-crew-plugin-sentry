import { Fragment, useEffect, useState } from 'react';
import { Skeleton, Tabs } from 'antd';
import styled from 'styled-components';
import { DownOutlined, RightCircleOutlined } from '@ant-design/icons';
import { Banner } from '@comobytes/agent-crew-ui/Banner';
import { Button } from '@comobytes/agent-crew-ui/Button';
import { COLOR, MONO, RADIUS } from '@comobytes/agent-crew-ui/theme/tokens';
import { IssueFlags, LevelTag, timeAgo } from './SentryBits';
import { SkillDropdown } from './SentrySkillMenu';
import type { SentryCtx, SkillInfo } from './sentry.host';
import { toLocationFromFrame } from './sentry.mappers';
import type { SentryCrumb, SentryEvent, SentryException, SentryFrame, SentryIssue, SentryIssueResult } from './sentry.types';

const Stack = styled.div`
  display: grid;
  gap: 12px;
`;
const Line = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
`;
const Heading = styled.h4`
  margin: 0;
  word-break: break-word;
`;
const Muted = styled.span`
  color: ${COLOR.text2};
  word-break: break-word;
`;
const FrameBox = styled.div<{ $inApp: boolean }>`
  padding-left: 8px;
  border-left: 3px solid ${({ $inApp }) => ($inApp ? COLOR.primary : COLOR.lineStrong)};
`;
const Code = styled.pre`
  margin: 4px 0 0;
  padding: 10px 0;
  overflow-x: auto;
  border: 1px solid ${COLOR.line};
  border-radius: ${RADIUS.control};
  background: ${COLOR.editorBg};
  color: ${COLOR.text};
  font: 12px/20px ${MONO};
`;
const CodeLine = styled.div<{ $hit: boolean }>`
  width: max-content;
  min-width: 100%;
  padding: 0 12px 0 0;
  background: ${({ $hit }) => ($hit ? COLOR.tintRedBg : 'transparent')};
  font-weight: ${({ $hit }) => ($hit ? 700 : 400)};
`;
const Table = styled.dl`
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  gap: 4px 16px;
  margin: 0;
  dd { margin: 0; word-break: break-word; }
  dt { color: ${COLOR.muted}; }
`;

type FrameViewProps = { frame: SentryFrame };

const FrameView = ({ frame }: FrameViewProps) => (
  <FrameBox $inApp={frame.inApp}>
    <code>{toLocationFromFrame(frame)}</code>
    {!!frame.context.length && (
      <Code>
        {frame.context.map((c) => (
          <CodeLine
            key={c.line}
            $hit={c.line === frame.line}
          >{String(c.line).padStart(5)}  {c.text}</CodeLine>
))}
      </Code>
    )}
  </FrameBox>
);

type ExceptionProps = { exception: SentryException };

/** Innermost call first, in-app frames only until asked for the framework ones. */
const ExceptionView = ({ exception }: ExceptionProps) => {
  const [all, setAll] = useState(false);
  const ordered = [...exception.frames].reverse();
  const shown = all || !ordered.some((f) => f.inApp) ? ordered : ordered.filter((f) => f.inApp);
  const hidden = ordered.length - shown.length;
  return (
    <Stack>
      <strong>{exception.type}{exception.value ? `: ${exception.value}` : ''}</strong>
      {shown.map((f, n) => (
        <FrameView
          key={`${n}:${toLocationFromFrame(f)}`}
          frame={f}
        />
))}
      {hidden > 0 && <Button
        kind="link"
        size="small"
        onClick={() => setAll(true)}
                     >+ {hidden} framework frames hidden</Button>}
      {!ordered.length && <Muted>No stack frames</Muted>}
    </Stack>
  );
};

type CrumbViewProps = { crumb: SentryCrumb };

const CrumbView = ({ crumb }: CrumbViewProps) => (
  <div>
    <Muted>{timeAgo(crumb.timestamp)} · {crumb.category || 'event'}{crumb.level !== 'info' ? ` · ${crumb.level}` : ''}</Muted>
    {crumb.message && <div>{crumb.message}</div>}
  </div>
);

const TAG_ORDER = ['release', 'environment', 'browser', 'url'];

/** release, environment, browser, url and handled first, then the rest. */
const toTagRows = (event: SentryEvent): [string, string][] => {
  const handled = event.exceptions.find((x) => x.handled !== undefined)?.handled;
  const rows = [...event.tags].sort((a, b) => (TAG_ORDER.indexOf(a.key) + 1 || 99) - (TAG_ORDER.indexOf(b.key) + 1 || 99)).map((t): [string, string] => [t.key, t.value]);
  return handled === undefined ? rows : [...rows, ['handled', handled ? 'yes' : 'no']];
};

type EventTabsProps = { event: SentryEvent };

const EventTabs = ({ event }: EventTabsProps) => (
  <Tabs
    size="small"
    items={[
      {
        key: 'stack',
        label: 'stack',
        children: event.exceptions.length
          ? <Stack>{event.exceptions.map((x, n) => (
            <ExceptionView
              key={n}
              exception={x}
            />
))}</Stack>
          : <Muted>{event.message || event.title || 'The event has no stack trace.'}</Muted>,
      },
      {
        key: 'breadcrumbs',
        label: `breadcrumbs${event.breadcrumbs.length ? ` (${event.breadcrumbs.length})` : ''}`,
        children: event.breadcrumbs.length ? <Stack>{event.breadcrumbs.map((c, n) => (
          <CrumbView
            key={n}
            crumb={c}
          />
))}</Stack> : <Muted>No breadcrumbs.</Muted>,
      },
      {
        key: 'tags',
        label: 'tags',
        children: toTagRows(event).length ? <Table>{toTagRows(event).map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>)}</Table> : <Muted>No tags.</Muted>,
      },
    ]}
  />
);

export type SentryDetailProps = {
  ctx: SentryCtx;
  issue: SentryIssue;
  skills: SkillInfo[];
  onTask: (issue: SentryIssue, event?: SentryEvent, note?: string) => void;
  onSkill: (skill: string, issue: SentryIssue) => void;
};

/** The selected error: summary, actions and its latest event (stack, breadcrumbs, tags). */
export const SentryDetail = ({ ctx, issue: listed, skills, onTask, onSkill }: SentryDetailProps) => {
  const [result, setResult] = useState<SentryIssueResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    setResult(null);
    setError(null);
    ctx.api<SentryIssueResult>(`/issue?ref=${encodeURIComponent(listed.id)}`)
      .then((r) => { if (live) setResult(r); })
      .catch((e: Error) => { if (live) setError(e.message); });
    return () => { live = false; };
  }, [ctx, listed.id]);

  const issue = { ...listed, ...(result?.issue ?? {}), stats: listed.stats, statsKey: listed.statsKey };
  const event = result?.event;
  const [type, ...rest] = issue.title.split(': ');
  return (
    <Stack>
      <Line>
        <LevelTag level={issue.level} />
        <Muted>{issue.shortId}</Muted>
        <IssueFlags issue={issue} />
      </Line>
      <Heading>{type}</Heading>
      {!!rest.length && <Muted>{rest.join(': ')}</Muted>}
      {issue.culprit && <Muted>{issue.culprit}</Muted>}
      <Muted>
        {issue.count.toLocaleString()} events · {issue.userCount.toLocaleString()} users · first {timeAgo(issue.firstSeen)} · last {timeAgo(issue.lastSeen)}
      </Muted>
      <Line>
        <Button
          kind="primary"
          size="small"
          icon={<RightCircleOutlined />}
          disabled={!ctx.newTask || (!result && !error)}
          onClick={() => onTask(issue, event, result?.eventError ?? error ?? undefined)}
        >
          start task
        </Button>
        <SkillDropdown
          skills={skills}
          enabled={!!ctx.startTask}
          onPick={(s) => onSkill(s, issue)}
        >
          {({ disabled }) => (
            <Button
              size="small"
              disabled={disabled}
              icon={<DownOutlined />}
              iconPlacement="end"
            >run skill</Button>
)}
        </SkillDropdown>
        {issue.url && <Button
          size="small"
          href={issue.url}
          target="_blank"
          rel="noreferrer"
                      >open in Sentry ↗</Button>}
      </Line>
      {error && <Banner
        live
        tone="bad"
        title={error}
                />}
      {result?.eventError && <Banner
        tone="warn"
        title="The latest event could not be loaded"
                             >{result.eventError}</Banner>}
      {!result && !error && <Skeleton active />}
      {event && (
        <>
          <strong>latest event · {timeAgo(event.dateCreated)}{event.platform ? ` · ${event.platform}` : ''}</strong>
          <EventTabs event={event} />
        </>
      )}
    </Stack>
  );
};
