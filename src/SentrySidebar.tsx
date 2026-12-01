import { Checkbox, Select } from 'antd';
import styled from 'styled-components';
import { CHIP_TONES, type ChipTone } from '@comobytes/agent-crew-ui/Chip';
import { SectionTitle } from '@comobytes/agent-crew-ui/SectionTitle';
import { COLOR, RADIUS } from '@comobytes/agent-crew-ui/theme/tokens';
import { countLevels, LEVELS } from './sentry.view';
import type { SentryIssue, SentryProject } from './sentry.types';

const TONES: ChipTone[] = ['blue', 'violet', 'accent', 'cyan'];

/** A stable chip tone per project slug, for its mark. */
export const toProjectTone = (slug: string): ChipTone => {
  let h = 0;
  for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TONES[h % TONES.length];
};

const Side = styled.aside`
  display: grid;
  align-content: start;
  gap: 16px;
  min-width: 0;
`;
const Title = styled.div`
  margin-bottom: 8px;
`;
const Item = styled.button<{ $active: boolean }>`
  display: flex;
  gap: 8px;
  align-items: center;
  width: 100%;
  min-height: 32px;
  padding: 0 10px;
  border: 0;
  border-radius: ${RADIUS.control};
  background: ${({ $active }) => ($active ? COLOR.panelActive : 'transparent')};
  color: ${({ $active }) => ($active ? COLOR.primary : COLOR.text2)};
  font: inherit;
  font-weight: ${({ $active }) => ($active ? 700 : 400)};
  text-align: left;
  cursor: pointer;
  &:hover { color: ${COLOR.primary}; }
`;
const Mark = styled.span<{ $tone: ChipTone }>`
  width: 8px;
  height: 8px;
  border-radius: ${RADIUS.chip};
  background: ${({ $tone }) => CHIP_TONES[$tone].fg};
`;
const Count = styled.span`
  margin-left: auto;
  color: ${COLOR.muted};
  font-size: 12px;
`;
const LevelRow = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;
const Hint = styled.div`
  padding: 4px 10px 0;
  color: ${COLOR.muted};
  font-size: 11px;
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
        <Title><SectionTitle title="projects" /></Title>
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
            <Mark $tone={toProjectTone(p.slug)} />
            {p.name}
            <Count>{p.unresolved ?? ''}</Count>
          </Item>
        ))}
        <Hint title="Set the project list in Settings → Plugins → Sentry (Default project)">+ choose projects: Settings → Plugins</Hint>
      </div>
      <div>
        <Title><SectionTitle title="level" /></Title>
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
        <Title><SectionTitle title="environment" /></Title>
        <Select
          aria-label="Environment"
          value={environment}
          options={envOptions}
          onChange={onEnvironment}
          popupMatchSelectWidth={false}
        />
      </div>
    </Side>
  );
};
