import { useEffect, useState } from 'react';
import { Alert, Button, Checkbox, Descriptions, Flex, Skeleton, Typography, theme } from 'antd';
import type { NewTaskDraft, WebPluginContext } from '@agent-crew/plugin-sdk/web';
import { IssueCounts, LevelTag, timeAgo } from './SentryBits';
import { toDraftFromIssue, toLocationFromFrame } from './sentry.mappers';
import type { SentryException, SentryFrame, SentryIssueResult } from './sentry.types';

/** Hosts that can open New Task from a tab offer `ctx.newTask`; older ones do not. */
type CtxWithNewTask = WebPluginContext & { newTask?: (draft: NewTaskDraft) => void };

const Frame = ({ frame }: { frame: SentryFrame }) => {
  const { token } = theme.useToken();
  return (
    <div style={{ borderLeft: `3px solid ${frame.inApp ? token.colorPrimary : token.colorBorder}`, paddingLeft: 8 }}>
      <Typography.Text code style={{ wordBreak: 'break-all' }}>{toLocationFromFrame(frame)}</Typography.Text>
      {frame.inApp && <Typography.Text type="secondary" style={{ marginLeft: 6, fontSize: 12 }}>in app</Typography.Text>}
      {!!frame.context.length && (
        <pre style={{ margin: '4px 0 0', padding: 8, overflowX: 'auto', fontSize: 12, background: token.colorFillQuaternary, borderRadius: token.borderRadius }}>
          {frame.context.map((c) => (
            <div key={c.line} style={c.line === frame.line ? { background: token.colorErrorBg, fontWeight: 600 } : undefined}>
              {String(c.line).padStart(5)}  {c.text}
            </div>
          ))}
        </pre>
      )}
    </div>
  );
};

const Exception = ({ exception, all }: { exception: SentryException; all: boolean }) => {
  // Innermost call first, like Sentry. Without "all frames", framework code is hidden unless nothing is in the app.
  const ordered = [...exception.frames].reverse();
  const anyInApp = ordered.some((f) => f.inApp);
  const shown = all || !anyInApp ? ordered : ordered.filter((f) => f.inApp);
  return (
    <Flex vertical gap={8}>
      <Typography.Text strong style={{ wordBreak: 'break-word' }}>{exception.type}{exception.value ? `: ${exception.value}` : ''}</Typography.Text>
      {shown.map((f, n) => <Frame key={`${n}:${toLocationFromFrame(f)}`} frame={f} />)}
      {shown.length < ordered.length && <Typography.Text type="secondary">{ordered.length - shown.length} framework frames hidden</Typography.Text>}
      {!ordered.length && <Typography.Text type="secondary">No stack frames</Typography.Text>}
    </Flex>
  );
};

/** One issue with its latest event: stack trace and tags. */
export const SentryDetail = ({ ctx, issueId }: { ctx: WebPluginContext; issueId: string }) => {
  const [result, setResult] = useState<SentryIssueResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [all, setAll] = useState(false);

  useEffect(() => {
    let live = true;
    setResult(null);
    setError(null);
    ctx.api<SentryIssueResult>(`/issue?ref=${encodeURIComponent(issueId)}`)
      .then((r) => { if (live) setResult(r); })
      .catch((e: Error) => { if (live) setError(e.message); });
    return () => { live = false; };
  }, [ctx, issueId]);

  if (error) return <Alert type="error" showIcon message={error} />;
  if (!result) return <Skeleton active />;
  const { issue, event, eventError } = result;
  const startTask = (ctx as CtxWithNewTask).newTask;
  return (
    <Flex vertical gap={16}>
      <Flex vertical gap={6}>
        <Flex gap={8} align="center" wrap>
          <LevelTag level={issue.level} />
          <Typography.Text type="secondary">{issue.shortId} · {issue.project.slug}</Typography.Text>
        </Flex>
        <Typography.Title level={5} style={{ margin: 0, wordBreak: 'break-word' }}>{issue.title}</Typography.Title>
        {issue.culprit && <Typography.Text type="secondary" style={{ wordBreak: 'break-word' }}>{issue.culprit}</Typography.Text>}
        <IssueCounts issue={issue} />
        <Flex gap={8} wrap>
          {issue.url && <Button size="small" href={issue.url} target="_blank" rel="noreferrer">Open in Sentry</Button>}
          {startTask && <Button size="small" type="primary" onClick={() => startTask(toDraftFromIssue(issue, event, eventError))}>Start task</Button>}
        </Flex>
      </Flex>

      {eventError && <Alert type="warning" showIcon message="The latest event could not be loaded" description={eventError} />}
      {event && (
        <Flex vertical gap={12}>
          <Flex justify="space-between" align="center" wrap gap={8}>
            <Typography.Text strong>Latest event · {timeAgo(event.dateCreated)}{event.platform ? ` · ${event.platform}` : ''}</Typography.Text>
            <Checkbox checked={all} onChange={(e) => setAll(e.target.checked)}>Show all frames</Checkbox>
          </Flex>
          {event.exceptions.length
            ? event.exceptions.map((x, n) => <Exception key={n} exception={x} all={all} />)
            : <Typography.Text type="secondary">{event.message || event.title || 'The event has no stack trace.'}</Typography.Text>}
          {!!event.tags.length && (
            <Descriptions size="small" bordered column={1} title="Tags" items={event.tags.map((t) => ({ key: t.key, label: t.key, children: <span style={{ wordBreak: 'break-word' }}>{t.value}</span> }))} />
          )}
        </Flex>
      )}
    </Flex>
  );
};
