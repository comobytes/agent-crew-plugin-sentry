import type { ReactNode } from 'react';
import { Tooltip } from 'antd';
import styled from 'styled-components';
import { DownOutlined, RightCircleOutlined, RightOutlined } from '@ant-design/icons';
import { Button } from '@comobytes/agent-crew-ui/Button';
import { CardFrame } from '@comobytes/agent-crew-ui/Card';
import { CHIP_TONES, type ChipTone } from '@comobytes/agent-crew-ui/Chip';
import { COLOR, RADIUS } from '@comobytes/agent-crew-ui/theme/tokens';
import { toProjectTone } from './SentrySidebar';
import type { ProjectGroup } from './sentry.view';

const Section = styled(CardFrame)`
  overflow: hidden;
`;
const Head = styled.div`
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 8px 12px;
`;
const Toggle = styled.button`
  display: flex;
  flex: 1;
  gap: 10px;
  align-items: center;
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: ${COLOR.text};
  font: inherit;
  text-align: left;
  cursor: pointer;
`;
const Tile = styled.span<{ $tone: ChipTone }>`
  display: inline-grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border: 1px solid ${({ $tone }) => CHIP_TONES[$tone].line};
  border-radius: ${RADIUS.chip};
  background: ${({ $tone }) => CHIP_TONES[$tone].bg};
  color: ${({ $tone }) => CHIP_TONES[$tone].fg};
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
`;
const Meta = styled.span`
  color: ${COLOR.muted};
  font-size: 12px;
`;
const Foot = styled.div`
  display: flex;
  justify-content: center;
  padding: 6px;
  border-top: 1px solid ${COLOR.line};
`;

export type SentryGroupProps = {
  group: ProjectGroup;
  environment: string;
  /** Unresolved issues of the project for the filters (M of "N of M"). */
  hits?: number;
  open: boolean;
  /** How many more rows the foot offers, and whether that needs a request. */
  hidden: number;
  loadingMore: boolean;
  triage: { enabled: boolean; busy: boolean; reason?: string };
  onToggle: () => void;
  onMore: () => void;
  onTriage: () => void;
  children: ReactNode;
};

/** One project: its header (with "triage project"), its rows, and "+ show N more". */
export const SentryGroup = ({ group, environment, hits, open, hidden, loadingMore, triage, onToggle, onMore, onTriage, children }: SentryGroupProps) => (
  <Section>
    <Head>
      <Toggle
        type="button"
        aria-expanded={open}
        onClick={onToggle}
      >
        {open ? <DownOutlined aria-hidden="true" /> : <RightOutlined aria-hidden="true" />}
        <Tile $tone={toProjectTone(group.slug)}>{group.name.slice(0, 2)}</Tile>
        <strong>{group.name}</strong>
        <Meta>{[group.platform, environment].filter(Boolean).join(' · ')}</Meta>
        <Meta>{group.issues.length}{hits !== undefined && hits > group.issues.length ? ` of ${hits}` : ''} unresolved</Meta>
      </Toggle>
      <Tooltip title={triage.reason}>
        <Button
          size="small"
          icon={<RightCircleOutlined />}
          busy={triage.busy}
          disabled={!triage.enabled}
          onClick={onTriage}
        >
          triage project
        </Button>
      </Tooltip>
    </Head>
    {open && children}
    {open && hidden > 0 && (
      <Foot>
        <Button
          kind="link"
          size="small"
          busy={loadingMore}
          onClick={onMore}
        >+ show {hidden} more</Button>
      </Foot>
    )}
  </Section>
);
