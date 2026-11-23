import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Button, Card, Drawer, Flex, Input, List, Select, Typography } from 'antd';
import type { WebPluginContext } from '@agent-crew/plugin-sdk/web';
import { IssueCounts, LevelTag } from './SentryBits';
import { SentryDetail } from './SentryDetail';
import type { SentryIssue, SentryListResult, SentryProjectsResult, SentryStatus } from './sentry.types';

/** The tab: unresolved issues of the configured projects, filtered by project and search text. */
export const SentryTab = ({ ctx }: { ctx: WebPluginContext }) => {
  const [status, setStatus] = useState<SentryStatus | null>(null);
  const [projects, setProjects] = useState<SentryProjectsResult['projects']>([]);
  const [project, setProject] = useState<string | undefined>();
  const [q, setQ] = useState('');
  const [issues, setIssues] = useState<SentryIssue[]>([]);
  const [errors, setErrors] = useState<SentryListResult['errors']>([]);
  const [nextCursor, setNextCursor] = useState<string | undefined>();
  const [truncated, setTruncated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  /** Answers of an older request are dropped: only the latest request may change the list. */
  const request = useRef(0);

  const load = useCallback(async (cursor?: string) => {
    const mine = ++request.current;
    setLoading(true);
    setFailure(null);
    try {
      const params = new URLSearchParams();
      if (project) params.set('project', project);
      if (q.trim()) params.set('q', q.trim());
      if (cursor) params.set('cursor', cursor);
      const r = await ctx.api<SentryListResult>(`/issues?${params}`);
      if (mine !== request.current) return;
      setIssues((cur) => (cursor ? [...cur, ...r.issues.filter((i) => !cur.some((c) => c.id === i.id))] : r.issues));
      setErrors(r.errors);
      setNextCursor(r.nextCursor);
      setTruncated(r.truncated);
    } catch (e) {
      if (mine !== request.current) return;
      if (!cursor) { setIssues([]); setNextCursor(undefined); setTruncated(false); }
      setErrors([]);
      setFailure((e as Error).message);
    } finally {
      if (mine === request.current) setLoading(false);
    }
  }, [ctx, project, q]);

  useEffect(() => { ctx.api<SentryStatus>('/status').then(setStatus).catch((e: Error) => setStatus({ configured: false, error: e.message, organization: '', projects: [] })); }, [ctx]);

  const ready = !!status?.configured;
  useEffect(() => { if (ready) void load(); }, [ready, load]);
  // The filter list is optional: if it fails, the issues call shows the same problem.
  useEffect(() => { if (ready) ctx.api<SentryProjectsResult>('/projects').then((r) => setProjects(r.projects)).catch(() => setProjects([])); }, [ready, ctx]);

  if (!status) return null;
  if (!status.configured) return <Card size="small" title="Sentry"><Typography.Text type="secondary">{status.error ?? 'Not set up'}</Typography.Text></Card>;

  return (
    <Flex vertical gap={12}>
      <Flex gap={8} wrap>
        <Select
          style={{ minWidth: 160, flex: '1 1 160px' }} allowClear placeholder={status.projects.length ? 'All configured projects' : 'All projects'} value={project} onChange={setProject}
          options={projects.map((p) => ({ value: p.slug, label: p.name === p.slug ? p.slug : `${p.name} (${p.slug})` }))}
        />
        <Input.Search
          style={{ flex: '2 1 200px' }} placeholder="Search, e.g. TypeError or level:fatal" allowClear defaultValue={q} onSearch={setQ}
          enterButton="Search"
        />
        <Button onClick={() => void load()} loading={loading}>Refresh</Button>
      </Flex>
      {failure && <Alert type="error" showIcon message={failure} action={<Button size="small" onClick={() => void load()}>Retry</Button>} />}
      {errors.map((e) => <Alert key={e.project} type="warning" showIcon message={`${e.project}: ${e.message}`} />)}
      {truncated && !nextCursor && <Alert type="info" showIcon message="Showing the newest issues of each project. Pick a project to page through all of them." />}
      <List
        size="small" bordered loading={loading && !issues.length} dataSource={issues}
        locale={{ emptyText: failure ? 'Nothing to show' : q.trim() ? 'No unresolved issues match' : 'No unresolved issues' }}
        loadMore={nextCursor ? <Flex justify="center" style={{ padding: 8 }}><Button loading={loading} onClick={() => void load(nextCursor)}>Load more</Button></Flex> : null}
        renderItem={(i) => (
          <List.Item onClick={() => setSelected(i.id)} style={{ cursor: 'pointer' }}>
            <Flex vertical gap={4} style={{ minWidth: 0, width: '100%' }}>
              <Typography.Text strong style={{ wordBreak: 'break-word' }}>{i.title}</Typography.Text>
              <Flex gap={8} wrap align="center">
                <LevelTag level={i.level} />
                <Typography.Text type="secondary">{i.shortId}{i.culprit ? ` · ${i.culprit}` : ''}</Typography.Text>
              </Flex>
              <Flex gap={8} wrap align="center">
                <IssueCounts issue={i} />
                {i.url && <a href={i.url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>Open in Sentry</a>}
              </Flex>
            </Flex>
          </List.Item>
        )}
      />
      <Drawer open={!!selected} onClose={() => setSelected(null)} width="min(720px, 100vw)" destroyOnHidden title={issues.find((i) => i.id === selected)?.shortId ?? 'Issue'}>
        {selected && <SentryDetail ctx={ctx} issueId={selected} />}
      </Drawer>
    </Flex>
  );
};
