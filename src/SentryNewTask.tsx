import { useEffect, useState } from 'react';
import { AutoComplete, Button, Flex, Tag, Typography } from 'antd';
import type { NewTaskProps } from '@agent-crew/plugin-sdk/web';
import { toDraftFromIssue } from './sentry.mappers';
import type { SentryIssueResult, SentryListResult, SentryStatus } from './sentry.types';

/** Start a task from a Sentry issue: pick a recent one, or paste an id, a short id like WEB-4K2 or its link. */
export const SentryNewTask = ({ ctx, open, linked, onPick, onClear }: NewTaskProps) => {
  const [status, setStatus] = useState<SentryStatus | null>(null);
  const [list, setList] = useState<SentryListResult['issues']>([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    ctx.api<SentryStatus>('/status').then(async (s) => {
      setStatus(s);
      if (s.configured) {
        const r = await ctx.api<SentryListResult>('/issues').catch((e: Error) => { setError(e.message); return null; });
        setList(r?.issues ?? []);
      }
    }).catch((e: Error) => setStatus({ configured: false, error: e.message, organization: '', projects: [] }));
  }, [open, ctx]);

  const load = async (value: string) => {
    setBusy(true);
    setError(null);
    try {
      const { issue, event, eventError } = await ctx.api<SentryIssueResult>(`/issue?ref=${encodeURIComponent(value)}`);
      onPick(toDraftFromIssue(issue, event, eventError));
      setNote(eventError ? `The stack trace could not be loaded (${eventError}). The task has the issue details only.` : null);
      setText('');
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };

  if (!status) return null;
  if (!status.configured) return <Typography.Paragraph type="secondary">Sentry: {status.error ?? 'not set up'}</Typography.Paragraph>;
  if (linked) return (
    <Flex vertical style={{ marginBottom: 12 }}>
      <Flex gap={8} align="center">
        <Typography.Text type="secondary">Linked to Sentry issue</Typography.Text>
        <Tag closable onClose={() => { setNote(null); onClear(); }}>{linked}</Tag>
      </Flex>
      {note && <Typography.Text type="secondary">{note}</Typography.Text>}
    </Flex>
  );
  return (
    <div style={{ marginBottom: 12 }}>
      <Flex gap={8}>
        <AutoComplete
          style={{ flex: 1 }} value={text} onChange={setText} onSelect={(v: string) => void load(v)} disabled={busy} popupMatchSelectWidth
          options={list.map((i) => ({ value: i.id, label: `${i.shortId} · ${i.title} (${i.level}, ${i.count} events)` }))}
          placeholder="Start from a Sentry issue: pick one or paste WEB-4K2 / its link"
          filterOption={(input, o) => String(o?.label ?? '').toLowerCase().includes(input.toLowerCase())}
        />
        <Button loading={busy} disabled={!text.trim()} onClick={() => void load(text.trim())}>Load</Button>
      </Flex>
      {error && <Typography.Text type="secondary">{error}</Typography.Text>}
    </div>
  );
};
