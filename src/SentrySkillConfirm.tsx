import { useEffect, useState, type KeyboardEvent } from 'react';
import { Checkbox, Input, Modal } from 'antd';
import styled from 'styled-components';

const Field = styled.label`
  display: grid;
  gap: 4px;
  margin-top: 12px;
  color: ${({ theme }) => theme.token.colorTextSecondary};
  font-size: 12px;
`;
const Summary = styled.div`
  padding: 8px;
  border-radius: ${({ theme }) => theme.token.borderRadius}px;
  background: ${({ theme }) => theme.token.colorFillQuaternary};
  color: ${({ theme }) => theme.token.colorText};
  word-break: break-word;
`;
const Note = styled.div`
  margin-top: 12px;
  color: ${({ theme }) => theme.token.colorTextTertiary};
  font-size: 12px;
`;
const Warn = styled.span`
  color: ${({ theme }) => theme.token.colorWarning};
`;

export type SkillConfirmProps = {
  skill: string;
  summary: string;
  /** The argument to edit; null when every selected issue gets its own link. */
  arg: string | null;
  repo: string;
  /** The project the "use as default" box is about; null when the run spans several. */
  defaultFor: string | null;
  onCancel: () => void;
  onRun: (v: { arg: string; repo: string; makeDefault: boolean }) => void;
};

/** The last step before a skill runs: what it gets, where it runs, and a way to make it the project's default. */
export const SkillConfirm = ({ skill, summary, arg, repo, defaultFor, onCancel, onRun }: SkillConfirmProps) => {
  const [argText, setArgText] = useState(arg ?? '');
  const [repoText, setRepoText] = useState(repo);
  const [makeDefault, setMakeDefault] = useState(false);
  useEffect(() => { setArgText(arg ?? ''); setRepoText(repo); setMakeDefault(false); }, [skill, arg, repo]);
  const missingRepo = !repoText.trim();
  const canRun = !missingRepo && (arg === null || !!argText.trim());
  const run = () => { if (canRun) onRun({ arg: argText.trim(), repo: repoText.trim(), makeDefault }); };
  const handleKey = (e: KeyboardEvent) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) run(); };
  return (
    <Modal
      open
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
        {arg !== null && (
          <Field>
            argument
            <Input
              value={argText}
              onChange={(e) => setArgText(e.target.value)}
            />
          </Field>
        )}
        <Field>
          repo {missingRepo && <Warn>no repository is mapped for this project: enter one (or set it in Settings → Plugins → Sentry)</Warn>}
          <Input
            value={repoText}
            placeholder="/Users/me/project"
            onChange={(e) => setRepoText(e.target.value)}
          />
        </Field>
        <Field>
          model
          <Input
            value="the skill's default"
            disabled
          />
        </Field>
        {defaultFor && (
          <Field>
            <Checkbox
              checked={makeDefault}
              onChange={(e) => setMakeDefault(e.target.checked)}
            >use this skill as the default for {defaultFor} (▶ runs it)</Checkbox>
          </Field>
        )}
        <Note>runs in its own worktree · shows up in Run</Note>
      </div>
    </Modal>
  );
};
