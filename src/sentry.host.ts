import type { NewTaskDraft, WebPluginContext } from '@comobytes/agent-crew-sdk/web';

export type SkillInfo = { name: string; description?: string };
/** What New Task is filled with. `repoPath` is read by hosts that support it; older hosts ignore it. */
export type SentryDraft = NewTaskDraft & { repoPath?: string };

/**
 * What this tab asks of the host beyond the SDK of today. Each one is optional: the tab hides or disables what the host
 * cannot do. Skills start with the SDK's own `ctx.startTask`.
 */
export type SentryCtx = WebPluginContext & {
  newTask?: (draft: SentryDraft) => void;
  listSkills?: () => Promise<SkillInfo[]>;
  /** Opens a run in the Run tab. */
  openRun?: (id: string) => void;
};

/** The skills the tab offers when the host cannot list them. */
export const FALLBACK_SKILLS: SkillInfo[] = [
  { name: 'sentry-issue-triage', description: 'Investigate one Sentry issue' },
  { name: 'sentry-daily-triage', description: 'Triage the unresolved issues of a project' },
];
