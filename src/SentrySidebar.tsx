import { Checkbox, Select } from 'antd';
import styled from 'styled-components';
import { countLevels, LEVELS } from './sentry.view';
import type { SentryIssue, SentryProject } from './sentry.types';

const COLORS = ['#3d8bfd', '#9b6bff', '#2fb67c', '#e8a33d', '#e0566b', '#35b6c9'];

/** A stable colour per project slug, for its mark. */
export const projectColor = (slug: string): string => {
  let h = 0;
  for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return COLORS[h % COLORS.length];
};

const Side = styled.aside`
  display: grid;
  align-content: start;
  gap: 16px;
  min-width: 0;
`;
const Title = styled.div`
  margin-bottom: 4px;
  color: ${({ theme }) => theme.token.colorTextTertiary};
  font-size: 11px;
  text-transform: uppercase;
`;
const Item = styled.button<{ $active: boolean }>`
  display: flex;
  gap: 8px;
  align-items: center;
  width: 100%;
  padding: 4px 8px;
  border: 0;
  border-radius: ${({ theme }) => theme.token.borderRadiusSM}px;
  background: ${({ $active, theme }) => ($active ? theme.token.colorFillSecondary : 'transparent')};
  color: ${({ theme }) => theme.token.colorText};
  text-align: left;
  cursor: pointer;
  &:hover { background: ${({ theme }) => theme.token.colorFillTertiary}; }
`;
const Mark = styled.span<{ $color: string }>`
  width: 8px;
  height: 8px;
  border-radius: var(--ac-radius-chip, 3px);
  background: ${({ $color }) => $color};
`;
const Count = styled.span`
  margin-left: auto;
  color: ${({ theme }) => theme.token.colorTextSecondary};
  font-size: 12px;
`;
const LevelRow = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;
const Hint = styled.div`
  padding: 0 8px;
  color: ${({ theme }) => theme.token.colorTextTertiary};
  font-size: 12px;
`;

export type SentrySidebarProps = {
  projects: SentryProject[];
  /** The slug picked, or undefined for all projects. */
  project?: string;
  levels: string[];
  /** The issues loaded before the level filter, for the counts. */
  issues: SentryIssue[];
  environment: string;
  environments: string[];
  onProject: (slug?: string) => void;
  onLevels: (levels: string[]) => void;
  onEnvironment: (env: string) => void;
};

/** Projects, levels and environment: the left column. */
export const SentrySidebar = ({ projects, project, levels, issues, environment, environments, onProject, onLevels, onEnvironment }: SentrySidebarProps) => {
  const counts = countLevels(issues);
  const total = projects.reduce((n, p) => n + (p.unresolved ?? 0), 0);
  const toggle = (level: string, on: boolean) => onLevels(on ? [...levels, level] : levels.filter((l) => l !== level));
  const envOptions = [{ value: '', label: 'all environments' }, ...environments.map((e) => ({ value: e, label: e }))];
  return (
    <Side>
      <div>
        <Title>projects</Title>
        <Item
          type="button"
          $active={!project}
          onClick={() => onProject(undefined)}
        >
          all projects
          <Count>{total || ''}</Count>
        </Item>
        {projects.map((p) => (
          <Item
            key={p.slug}
            type="button"
            $active={project?.toLowerCase() === p.slug.toLowerCase()}
            onClick={() => onProject(p.slug)}
          >
            <Mark $color={projectColor(p.slug)} />
            {p.name}
            <Count>{p.unresolved ?? ''}</Count>
          </Item>
        ))}
        <Hint title="Set the project list in Settings → Plugins → Sentry (Default project)">+ choose projects: Settings → Plugins</Hint>
      </div>
      <div>
        <Title>level</Title>
        {LEVELS.map((l) => (
          <LevelRow key={l}>
            <Checkbox
              checked={levels.includes(l)}
              onChange={(e) => toggle(l, e.target.checked)}
            >{l}</Checkbox>
            <Count>{counts[l] ?? 0}</Count>
          </LevelRow>
        ))}
      </div>
      <div>
        <Title>environment</Title>
        <Select
          size="small"
          value={environment}
          options={envOptions}
          onChange={onEnvironment}
          popupMatchSelectWidth={false}
        />
      </div>
    </Side>
  );
};
