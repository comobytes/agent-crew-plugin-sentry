import styled from 'styled-components';
import { CHIP_TONES, type ChipTone } from '@comobytes/agent-crew-ui/Chip';
import { SectionTitle } from '@comobytes/agent-crew-ui/SectionTitle';
import { COLOR } from '@comobytes/agent-crew-ui/theme/tokens';
import { toLevelTone } from './SentryBits';
import { TogglePills } from './SentryTogglePills';
import { countLevels, LEVELS, toToggled } from './sentry.view';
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
const Hint = styled.div`
  padding: 4px 10px 0;
  color: ${COLOR.muted};
  font-size: 11px;
`;

export type SentrySidebarProps = {
  projects: SentryProject[];
  /** The slugs picked; none means all projects. */
  picked: string[];
  /** The levels picked; none means all of them. */
  levels: string[];
  /** The issues loaded before the level filter, for the counts. */
  issues: SentryIssue[];
  /** The environments picked; none means all of them. */
  pickedEnvironments: string[];
  environments: string[];
  onProjects: (slugs: string[]) => void;
  onLevels: (levels: string[]) => void;
  onEnvironments: (environments: string[]) => void;
};

/** Projects, levels and environments: the left column. */
export const SentrySidebar = ({ projects, picked, levels, issues, pickedEnvironments, environments, onProjects, onLevels, onEnvironments }: SentrySidebarProps) => {
  const counts = countLevels(issues);
  const total = projects.reduce((n, p) => n + (p.unresolved ?? 0), 0);
  const levelPills = [
    { key: '', label: 'all levels', on: !levels.length, onSelect: () => onLevels([]) },
    ...LEVELS.map((l) => ({
      key: l,
      label: l,
      count: counts[l] ?? 0,
      on: levels.includes(l),
      dot: CHIP_TONES[toLevelTone(l)].fg,
      onSelect: () => onLevels(toToggled(levels, l)),
    })),
  ];
  const projectPills = [
    { key: '', label: 'all projects', count: total || undefined, on: !picked.length, onSelect: () => onProjects([]) },
    ...projects.map((p) => ({
      key: p.slug,
      label: p.name,
      count: p.unresolved,
      on: picked.includes(p.slug),
      dot: CHIP_TONES[toProjectTone(p.slug)].fg,
      onSelect: () => onProjects(toToggled(picked, p.slug)),
    })),
  ];
  const environmentPills = [
    { key: '', label: 'all environments', on: !pickedEnvironments.length, onSelect: () => onEnvironments([]) },
    ...environments.map((e) => ({ key: e, label: e, on: pickedEnvironments.includes(e), onSelect: () => onEnvironments(toToggled(pickedEnvironments, e)) })),
  ];
  return (
    <Side>
      <div>
        <Title><SectionTitle title="projects" /></Title>
        <TogglePills
          label="Projects"
          options={projectPills}
        />
        <Hint title="Set the project list in Settings → Plugins → Sentry (Default project)">+ choose projects: Settings → Plugins</Hint>
      </div>
      <div>
        <Title><SectionTitle title="level" /></Title>
        <TogglePills
          label="Levels"
          options={levelPills}
        />
      </div>
      <div>
        <Title><SectionTitle title="environment" /></Title>
        <TogglePills
          label="Environments"
          options={environmentPills}
        />
      </div>
    </Side>
  );
};
