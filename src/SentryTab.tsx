import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Button, Drawer, Input, Segmented, Select, message } from 'antd';
import styled from 'styled-components';
import type { WebPluginContext } from '@comobytes/agent-crew-sdk/web';
import { PageHeader } from './PageHeader';
import { Chip, timeAgo } from './SentryBits';
import { SentryDetail } from './SentryDetail';
import { SentryGroup } from './SentryGroup';
import { SentryRow } from './SentryRow';
import { SentrySidebar } from './SentrySidebar';
import { SkillConfirm } from './SentrySkillConfirm';
import { SkillDropdown } from './SentrySkillMenu';
import { EmptyState, FailureAlert, LoadingRows, SetupState } from './SentryStates';
import { FALLBACK_SKILLS, type SentryCtx, type SkillInfo } from './sentry.host';
import { toDraftFromIssue, toDraftFromIssues, toSkillOptions, toSkillTaskFromIssue, toTriageTaskFromProject } from './sentry.mappers';
import { readDefaultSkill, writeDefaultSkill } from './sentry.prefs';
import type { SentryEnvironmentsResult, SentryIssue, SentryIssueResult, SentryListResult, SentryProject, SentryProjectsResult, SentryRunsResult, SentryRunState, SentryStatus } from './sentry.types';
import { DEFAULT_LEVELS, filterByLevels, groupByProject, PERIOD_OPTIONS, ROWS_SHOWN, SORT_OPTIONS, toRepoForProject } from './sentry.view';

const MORE_ROWS = 20;
const TRIAGE_SKILL = 'sentry-daily-triage';

const Page = styled.div`
  display: grid;
  gap: 16px;
`;
const Header = styled.header`
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  align-items: center;
`;
const Spacer = styled.span`
  flex: 1;
`;
const Muted = styled.span`
  color: ${({ theme }) => theme.token.colorTextSecondary};
  font-size: 12px;
`;
const Body = styled.div`
  display: grid;
  grid-template-columns: 200px minmax(0, 1fr);
  gap: 24px;
  align-items: start;
  @media (max-width: 800px) { grid-template-columns: minmax(0, 1fr); }
`;
const Main = styled.div`
  display: grid;
  gap: 12px;
  min-width: 0;
`;
const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
`;
const Search = styled(Input)`
  flex: 1 1 220px;
`;
const Bulk = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  padding: 8px 12px;
  border: 1px solid ${({ theme }) => theme.token.colorPrimaryBorder};
  border-radius: ${({ theme }) => theme.token.borderRadius}px;
  background: ${({ theme }) => theme.token.colorPrimaryBg};
`;

/** What a skill run is about: some issues, or a whole project. */
type Pending = { skill: string; issues: SentryIssue[]; project?: string };

const toParams = (f: { q: string; environment: string; period: string; sort: string }, extra: Record<string, string | undefined> = {}) => {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q);
  if (f.environment) p.set('environment', f.environment);
  p.set('period', f.period);
  p.set('sort', f.sort);
  for (const [k, v] of Object.entries(extra)) if (v) p.set(k, v);
  return p;
};

const toKey = (project: string) => project.toLowerCase();

/** The tab: unresolved errors per project, with a task or a skill one click from each. */
type SentryTabProps = { ctx: WebPluginContext };

export const SentryTab = ({ ctx: baseCtx }: SentryTabProps) => {
  const ctx = baseCtx as SentryCtx;
  const [status, setStatus] = useState<SentryStatus | null>(null);
  const [projects, setProjects] = useState<SentryProject[]>([]);
  const [environments, setEnvironments] = useState<string[]>([]);
  const [envReady, setEnvReady] = useState(false);
  const [project, setProject] = useState<string | undefined>();
  const [levels, setLevels] = useState<string[]>(DEFAULT_LEVELS);
  const [environment, setEnvironment] = useState('');
  const [period, setPeriod] = useState('24h');
  const [sort, setSort] = useState('date');
  const [q, setQ] = useState('');
  const [qDraft, setQDraft] = useState('');
  const [issues, setIssues] = useState<SentryIssue[]>([]);
  const [hits, setHits] = useState<Record<string, number>>({});
  const [cursors, setCursors] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<SentryListResult['errors']>([]);
  const [truncated, setTruncated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [lastLoaded, setLastLoaded] = useState<number | undefined>();
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState<string[]>([]);
  const [closed, setClosed] = useState<string[]>([]);
  const [shown, setShown] = useState<Record<string, number>>({});
  const [loadingMore, setLoadingMore] = useState<string[]>([]);
  const [runs, setRuns] = useState<Record<string, SentryRunState>>({});
  const [skills, setSkills] = useState<SkillInfo[]>(FALLBACK_SKILLS);
  const [pending, setPending] = useState<Pending | null>(null);
  const [launching, setLaunching] = useState<string[]>([]);
  const [seenIn7d, setSeenIn7d] = useState<number | undefined>();
  /** Answers of an older request are dropped: only the latest request may change the list. */
  const request = useRef(0);
  const searchRef = useRef<HTMLInputElement>(null);

  const filters = useMemo(() => ({ q, environment, period, sort }), [q, environment, period, sort]);
  const ready = !!status?.configured;

  const load = useCallback(async () => {
    const mine = ++request.current;
    setLoading(true);
    setFailure(null);
    try {
      const r = await ctx.api<SentryListResult>(`/issues?${toParams(filters, { project })}`);
      if (mine !== request.current) return;
      setIssues(r.issues);
      setErrors(r.errors);
      setHits(r.hits);
      setCursors(r.cursors);
      setTruncated(r.truncated);
      setShown({});
      setLastLoaded(Date.now());
    } catch (e) {
      // The last list stays on screen: an unreachable Sentry should not blank the tab.
      if (mine === request.current) { setErrors([]); setFailure((e as Error).message); }
    } finally {
      if (mine === request.current) setLoading(false);
    }
  }, [ctx, filters, project]);

  const loadRuns = useCallback(() => {
    ctx.api<SentryRunsResult>('/runs').then((r) => setRuns(r.runs)).catch(() => undefined);
  }, [ctx]);

  useEffect(() => { ctx.api<SentryStatus>('/status').then(setStatus).catch((e: Error) => setStatus({ configured: false, error: e.message, organization: '', projects: [] })); }, [ctx]);

  useEffect(() => {
    if (!ready) return;
    ctx.api<SentryEnvironmentsResult>('/environments')
      .then((r) => { setEnvironments(r.environments); if (r.environments.includes('production')) setEnvironment('production'); })
      .catch(() => undefined)
      .finally(() => setEnvReady(true));
    loadRuns();
    ctx.listSkills?.().then((s) => { if (s.length) setSkills(s); }).catch(() => undefined);
    return ctx.on('runs-changed', loadRuns);
  }, [ready, ctx, loadRuns]);

  useEffect(() => { if (ready && envReady) void load(); }, [ready, envReady, load]);
  // Counts are optional decoration: if they fail, the issue list shows the same problem.
  useEffect(() => {
    if (!ready || !envReady) return;
    ctx.api<SentryProjectsResult>(`/projects?${toParams(filters)}`).then((r) => setProjects(r.projects)).catch(() => setProjects([]));
  }, [ready, envReady, ctx, filters]);

  const filtered = useMemo(() => filterByLevels(issues, levels), [issues, levels]);
  const groups = useMemo(() => groupByProject(filtered, projects), [filtered, projects]);
  const empty = ready && envReady && !loading && !failure && !filtered.length;

  useEffect(() => {
    setSeenIn7d(undefined);
    if (!empty || period === '7d') return;
    ctx.api<SentryListResult>(`/issues?${toParams({ ...filters, period: '7d' }, { project })}`)
      .then((r) => setSeenIn7d(Object.values(r.hits).reduce((n, h) => n + h, 0) || r.issues.length))
      .catch(() => undefined);
  }, [empty, ctx, filters, period, project]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
      if (e.key === '/' && !typing) { e.preventDefault(); searchRef.current?.focus(); }
      if (e.key === 'Escape' && !typing) setChecked([]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const repoFor = (slug: string) => toRepoForProject(status?.repos, slug);
  const defaultSkillFor = (slug: string) => readDefaultSkill(slug) ?? status?.skills?.[toKey(slug)];
  const markBusy = (key: string, on: boolean) => setLaunching((cur) => (on ? [...cur, key] : cur.filter((k) => k !== key)));

  const readEvent = async (issue: SentryIssue): Promise<{ event?: SentryIssueResult['event']; eventError?: string }> =>
    ctx.api<SentryIssueResult>(`/issue?ref=${encodeURIComponent(issue.id)}`).catch((e: Error) => ({ event: undefined, eventError: e.message }));

  const openNewTask = async (issue: SentryIssue, event?: SentryIssueResult['event'], note?: string) => {
    if (!ctx.newTask) return;
    const key = `task:${issue.id}`;
    markBusy(key, true);
    try {
      let ev = event;
      let why = note;
      if (!ev && !why) {
        const r = await readEvent(issue);
        ev = r.event;
        why = r.eventError;
      }
      ctx.newTask(toDraftFromIssue(issue, ev, why, repoFor(issue.project.slug)));
    } finally { markBusy(key, false); }
  };

  const startBulkTask = () => {
    const picked = issues.filter((i) => checked.includes(i.id));
    const repos = new Set(picked.map((i) => repoFor(i.project.slug)));
    ctx.newTask?.(toDraftFromIssues(picked, repos.size === 1 ? [...repos][0] : undefined));
  };

  /** Starts right away, one session per issue (or one for the whole project). Only ever called from a click. */
  const execute = async (skill: string, issuesToRun: SentryIssue[], repo: string, projectSlug?: string) => {
    if (!ctx.startTask) return;
    const keys = projectSlug ? [`triage:${projectSlug}`] : issuesToRun.map((i) => `skill:${i.id}`);
    keys.forEach((k) => markBusy(k, true));
    try {
      const options = toSkillOptions(skill, repo);
      if (projectSlug) {
        const loaded = issues.filter((i) => toKey(i.project.slug) === toKey(projectSlug));
        await ctx.startTask(toTriageTaskFromProject(projectSlug, loaded, hits[projectSlug] ?? loaded.length), options);
      } else {
        for (const i of issuesToRun) {
          const r = await readEvent(i);
          await ctx.startTask(toSkillTaskFromIssue(i, r.event, r.eventError), options);
          // Unchecked as it starts: after a failure, a retry of the selection does not start it twice.
          setChecked((cur) => cur.filter((id) => id !== i.id));
        }
      }
    } catch (e) {
      void message.error(`Could not run ${skill}: ${(e as Error).message}`);
    } finally {
      keys.forEach((k) => markBusy(k, false));
      setTimeout(loadRuns, 1000);
    }
  };

  /** ▶ with a default skill runs it at once when the repo is known; otherwise it asks. */
  const handleSkill = (skill: string, picked: SentryIssue[], direct = false) => {
    const repo = repoFor(picked[0].project.slug);
    if (direct && repo) void execute(skill, picked, repo);
    else setPending({ skill, issues: picked });
  };

  const handleTriage = (slug: string) => setPending({ skill: status?.skills?.[toKey(slug)] ?? TRIAGE_SKILL, issues: [], project: slug });

  const loadMore = async (slug: string) => {
    const cursor = cursors[slug];
    if (!cursor || loadingMore.includes(slug)) return;
    setLoadingMore((cur) => [...cur, slug]);
    try {
      const r = await ctx.api<SentryListResult>(`/issues?${toParams(filters, { project: slug, cursor })}`);
      setIssues((cur) => [...cur, ...r.issues.filter((i) => !cur.some((c) => c.id === i.id))]);
      setCursors((cur) => { const next = { ...cur }; if (r.nextCursor) next[slug] = r.nextCursor; else delete next[slug]; return next; });
    } catch (e) {
      void message.error((e as Error).message);
    } finally { setLoadingMore((cur) => cur.filter((s) => s !== slug)); }
  };

  const showMore = (slug: string, loaded: number) => {
    const current = shown[slug] ?? ROWS_SHOWN;
    if (current < loaded) setShown((cur) => ({ ...cur, [slug]: current + MORE_ROWS }));
    else void loadMore(slug).then(() => setShown((cur) => ({ ...cur, [slug]: current + MORE_ROWS })));
  };

  const toggleChecked = (id: string, on: boolean) => setChecked((cur) => (on ? [...cur, id] : cur.filter((c) => c !== id)));
  const toggleGroup = (slug: string) => setClosed((cur) => (cur.includes(slug) ? cur.filter((s) => s !== slug) : [...cur, slug]));
  const commitSearch = () => setQ(qDraft.trim());

  if (!status) return null;
  if (!status.configured) return (
    <Page>
      <PageHeader
        command="agent-crew --plugin --sentry"
        title="Sentry"
        description="Unresolved errors per project, each one click from a task."
      />
      <SetupState reason={status.error} />
    </Page>
  );

  const unresolved = projects.reduce((n, p) => n + (p.unresolved ?? 0), 0) || Object.values(hits).reduce((n, h) => n + h, 0);
  const host = status.baseUrl ? new URL(status.baseUrl).host : '';
  const selectedIssue = issues.find((i) => i.id === selected);
  const pickedIssues = issues.filter((i) => checked.includes(i.id));
  const confirmRepo = pending ? (pending.project ? repoFor(pending.project) : [...new Set(pending.issues.map((i) => repoFor(i.project.slug) ?? ''))].length === 1 ? repoFor(pending.issues[0].project.slug) : undefined) : undefined;
  const confirmProjects = pending ? [...new Set(pending.issues.map((i) => i.project.slug))] : [];

  const handleRun = (v: { repo: string; makeDefault: boolean }) => {
    if (!pending) return;
    if (v.makeDefault && confirmProjects.length === 1) writeDefaultSkill(confirmProjects[0], pending.skill);
    void execute(pending.skill, pending.issues, v.repo, pending.project);
    setPending(null);
  };

  return (
    <Page>
      <Header>
        <PageHeader
          command="agent-crew --plugin --sentry"
          title="Sentry"
          description={`Unresolved errors per project, each one click from a task · ${unresolved} unresolved · ${projects.length || status.projects.length} projects`}
        />
        <Spacer />
        <Chip>{status.organization}{host ? ` · ${host}` : ''}</Chip>
        {lastLoaded && <Muted>synced {timeAgo(new Date(lastLoaded).toISOString())}</Muted>}
        <Button
          size="small"
          loading={loading}
          onClick={() => void load()}
        >refresh</Button>
        <Button
          size="small"
          href={`${status.baseUrl}/organizations/${status.organization}/issues/`}
          target="_blank"
          rel="noreferrer"
        >open in Sentry ↗</Button>
      </Header>
      <Body>
        <SentrySidebar
          projects={projects}
          project={project}
          levels={levels}
          issues={issues}
          environment={environment}
          environments={environments}
          onProject={setProject}
          onLevels={setLevels}
          onEnvironment={setEnvironment}
        />
        <Main>
          <Toolbar>
            <Search
              ref={searchRef as never}
              prefix="is:unresolved"
              placeholder="search (press / to focus)"
              allowClear
              value={qDraft}
              onChange={(e) => setQDraft(e.target.value)}
              onPressEnter={commitSearch}
              onBlur={commitSearch}
            />
            <Segmented
              size="small"
              value={period}
              options={[...PERIOD_OPTIONS]}
              onChange={(v) => setPeriod(String(v))}
            />
            <Select
              size="small"
              value={sort}
              options={SORT_OPTIONS.map((o) => ({ value: o.value, label: `sort: ${o.label}` }))}
              onChange={setSort}
            />
          </Toolbar>
          {!!checked.length && (
            <Bulk>
              <strong>{checked.length} selected</strong>
              <SkillDropdown
                skills={skills}
                enabled={!!ctx.startTask}
                onPick={(s) => setPending({ skill: s, issues: pickedIssues })}
              >
                {({ disabled }) => (
                  <Button
                    size="small"
                    disabled={disabled}
                  >run skill on {checked.length} ▾</Button>
)}
              </SkillDropdown>
              <Button
                size="small"
                disabled={!ctx.newTask}
                onClick={startBulkTask}
              >one task for {checked.length}</Button>
              <Button
                size="small"
                type="text"
                onClick={() => setChecked([])}
              >esc</Button>
            </Bulk>
          )}
          {failure && <FailureAlert
            message={failure}
            lastLoaded={lastLoaded}
            onRetry={() => void load()}
                      />}
          {errors.map((e) => (
            <Alert
              key={e.project}
              type="warning"
              showIcon
              message={`${e.project}: ${e.message}`}
            />
))}
          {truncated && <Alert
            type="info"
            showIcon
            message="Some projects have more issues than shown. Pick a project, or use + show more in its section."
                        />}
          {loading && !issues.length && <LoadingRows />}
          {empty && (
            <EmptyState
              project={project}
              period={period}
              seenIn7d={seenIn7d}
              onSevenDays={() => setPeriod('7d')}
              onAllProjects={() => setProject(undefined)}
            />
          )}
          {groups.map((g) => {
            const visible = shown[g.slug] ?? (project ? 25 : ROWS_SHOWN);
            const rows = g.issues.slice(0, visible);
            const total = hits[g.slug] ?? g.issues.length;
            const triageKey = `triage:${g.slug}`;
            const triageRun = runs[triageKey];
            const canTriage = !!ctx.startTask && triageRun?.state !== 'running';
            return (
              <SentryGroup
                key={g.slug}
                group={g}
                environment={environment}
                hits={total}
                open={!closed.includes(g.slug)}
                hidden={Math.max(0, total - rows.length)}
                loadingMore={loadingMore.includes(g.slug)}
                triage={{
                  enabled: canTriage && !launching.includes(triageKey),
                  busy: launching.includes(triageKey) || triageRun?.state === 'running',
                  reason: ctx.startTask ? (triageRun?.state === 'running' ? 'Triage is already running for this project' : undefined) : 'Running a skill needs a newer Agent Crew',
                }}
                onToggle={() => toggleGroup(g.slug)}
                onMore={() => showMore(g.slug, g.issues.length)}
                onTriage={() => handleTriage(g.slug)}
              >
                {rows.map((i) => (
                  <SentryRow
                    key={i.id}
                    ctx={ctx}
                    issue={i}
                    selected={selected === i.id}
                    checked={checked.includes(i.id)}
                    run={runs[i.shortId]}
                    skills={skills}
                    defaultSkill={defaultSkillFor(i.project.slug)}
                    busy={launching.includes(`task:${i.id}`) || launching.includes(`skill:${i.id}`)}
                    onOpen={() => setSelected(i.id)}
                    onCheck={(on) => toggleChecked(i.id, on)}
                    onTask={() => void openNewTask(i)}
                    onSkill={(s) => handleSkill(s, [i], s === defaultSkillFor(i.project.slug))}
                  />
                ))}
              </SentryGroup>
            );
          })}
        </Main>
      </Body>
      <Drawer
        open={!!selectedIssue}
        onClose={() => setSelected(null)}
        width="min(720px, 100vw)"
        destroyOnHidden
        title={selectedIssue?.shortId ?? 'Issue'}
      >
        {selectedIssue && (
          <SentryDetail
            ctx={ctx}
            issue={selectedIssue}
            skills={skills}
            onTask={(i, ev, note) => void openNewTask(i, ev, note)}
            onSkill={(s, i) => handleSkill(s, [i])}
          />
        )}
      </Drawer>
      {pending && (
        <SkillConfirm
          skill={pending.skill}
          summary={pending.project ? `Unresolved errors of ${pending.project} (the task lists the ones loaded in the tab)` : pending.issues.map((i) => `${i.shortId}: ${i.title}`).join('\n')}
          repo={confirmRepo ?? ''}
          sessions={pending.project ? 1 : pending.issues.length}
          defaultFor={confirmProjects.length === 1 && !pending.project ? confirmProjects[0] : null}
          onCancel={() => setPending(null)}
          onRun={handleRun}
        />
      )}
    </Page>
  );
};
