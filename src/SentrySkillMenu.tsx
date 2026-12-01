import { useState, type ReactNode } from 'react';
import { Dropdown, Input, Tooltip } from 'antd';
import styled from 'styled-components';
import { COLOR, RADIUS } from '@comobytes/agent-crew-ui/theme/tokens';
import type { SkillInfo } from './sentry.host';
import { splitSkills } from './sentry.view';

const OTHER_SHOWN = 6;

const Panel = styled.div`
  width: 280px;
  padding: 8px;
  border: 1px solid ${COLOR.line};
  border-radius: ${RADIUS.card};
  background: ${COLOR.panel};
`;
const Heading = styled.div`
  margin: 8px 0 2px;
  color: ${COLOR.muted};
  font-size: 11px;
`;
const Item = styled.button`
  display: block;
  width: 100%;
  padding: 6px 8px;
  border: 0;
  border-radius: ${RADIUS.control};
  background: transparent;
  color: ${COLOR.text};
  font: inherit;
  text-align: left;
  cursor: pointer;
  &:hover { background: ${COLOR.panelActive}; }
`;
const Hint = styled.div`
  margin-top: 8px;
  color: ${COLOR.muted};
  font-size: 12px;
`;
const More = styled(Item)`
  color: ${COLOR.text2};
`;

type SkillListProps = { skills: SkillInfo[]; onPick: (name: string) => void };

const SkillList = ({ skills, onPick }: SkillListProps) => {
  const [filter, setFilter] = useState('');
  const [all, setAll] = useState(false);
  const { suggested, other } = splitSkills(skills, filter);
  const otherShown = all ? other : other.slice(0, OTHER_SHOWN);
  const pick = (name: string) => () => onPick(name);
  const renderItem = (s: SkillInfo) => (
    <Item
      key={s.name}
      type="button"
      title={s.description}
      onClick={pick(s.name)}
    >
      {s.name}
    </Item>
  );
  return (
    <Panel>
      <Input
        size="small"
        allowClear
        autoFocus
        placeholder="Filter skills"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />
      {!!suggested.length && <Heading>suggested</Heading>}
      {suggested.map(renderItem)}
      {!!other.length && <Heading>other skills</Heading>}
      {otherShown.map(renderItem)}
      {!all && other.length > OTHER_SHOWN && <More
        type="button"
        onClick={() => setAll(true)}
                                             >all {skills.length} skills →</More>}
      {!suggested.length && !other.length && <Hint>No skill matches.</Hint>}
      <Hint>the skill gets the issue as its task</Hint>
    </Panel>
  );
};

type SkillDropdownProps = {
  skills: SkillInfo[];
  /** Without it the host cannot run a skill: the trigger is disabled and says why. */
  enabled: boolean;
  onPick: (name: string) => void;
  children: (props: { disabled: boolean }) => ReactNode;
};

/** Wraps a trigger button: opens the skill menu under it. */
export const SkillDropdown = ({ skills, enabled, onPick, children }: SkillDropdownProps) => {
  const [open, setOpen] = useState(false);
  const handlePick = (name: string) => { setOpen(false); onPick(name); };
  if (!enabled) return <Tooltip title="Running a skill needs a newer Agent Crew">{children({ disabled: true })}</Tooltip>;
  return (
    <Dropdown
      trigger={['click']}
      open={open}
      onOpenChange={setOpen}
      popupRender={() => (
        <SkillList
          skills={skills}
          onPick={handlePick}
        />
)}
    >
      {children({ disabled: false })}
    </Dropdown>
  );
};
