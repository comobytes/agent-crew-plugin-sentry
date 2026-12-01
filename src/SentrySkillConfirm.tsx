import { useEffect, useState, type KeyboardEvent } from 'react';
import { Checkbox, Input } from 'antd';
import styled from 'styled-components';
import { Modal } from '@comobytes/agent-crew-ui/Modal';
import { COLOR, RADIUS } from '@comobytes/agent-crew-ui/theme/tokens';

const Field = styled.label`
  display: grid;
  gap: 4px;
  margin-top: 12px;
  color: ${COLOR.text2};
  font-size: 12px;
`;
const Summary = styled.div`
  padding: 8px 12px;
  border: 1px solid ${COLOR.line};
  border-radius: ${RADIUS.control};
  background: ${COLOR.inset};
  color: ${COLOR.text};
  white-space: pre-line;
  word-break: break-word;
`;
const Note = styled.div`
  margin-top: 12px;
  color: ${COLOR.muted};
  font-size: 12px;
`;
const Warn = styled.span`
  color: ${COLOR.warn};
`;

export type SkillConfirmProps = {
  skill: string;
  summary: string;
  repo: string;
  /** How many sessions start: one per selected issue. */
  sessions: number;
  /** The project the "use as default" box is about; null when the run spans several. */
  defaultFor: string | null;
  onCancel: () => void;
  onRun: (v: { repo: string; makeDefault: boolean }) => void;
};

/** The last step before a skill runs: what it is about, where it runs, and a way to make it the project's default. */
export const SkillConfirm = ({ skill, summary, repo, sessions, defaultFor, onCancel, onRun }: SkillConfirmProps) => {
  const [repoText, setRepoText] = useState(repo);
  const [makeDefault, setMakeDefault] = useState(false);
  useEffect(() => { setRepoText(repo); setMakeDefault(false); }, [skill, repo]);
  const missingRepo = !repoText.trim();
  const canRun = !missingRepo;
  const run = () => { if (canRun) onRun({ repo: repoText.trim(), makeDefault }); };
  const handleKey = (e: KeyboardEvent) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) run(); };
  return (
    <Modal
      open
      size="picker"
      title={`Run ${skill}`}
      okText="run skill ⌘↵"
      okButtonProps={{ disabled: !canRun }}
      onOk={run}
      onCancel={onCancel}
      destroyOnHidden
    >
      <div
        role="presentation"
        onKeyDown={handleKey}
      >
        <Summary>{summary}</Summary>
        <Field>
          repo {missingRepo && <Warn>no repository is mapped for this project: enter one (or set it in Settings → Plugins → Sentry)</Warn>}
          <Input
            value={repoText}
            placeholder="/Users/me/project"
            onChange={(e) => setRepoText(e.target.value)}
          />
        </Field>
        {defaultFor && (
          <Field>
            <Checkbox
              checked={makeDefault}
              onChange={(e) => setMakeDefault(e.target.checked)}
            >use this skill as the default for {defaultFor} (the task button runs it)</Checkbox>
          </Field>
        )}
        <Note>{sessions > 1 ? `starts ${sessions} sessions` : 'starts a session'} right away, in its own worktree (a skill from the repo must be committed) · shows up in Run</Note>
      </div>
    </Modal>
  );
};
