import type { ReactNode } from 'react';
import styled from 'styled-components';
import { COLOR, RADIUS } from '@comobytes/agent-crew-ui/theme/tokens';

/** The look of the state selector in the Linear and GitHub plugins: a bordered bar of pills, each with a dot. */
const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px;
  border: 1px solid ${COLOR.line};
  border-radius: ${RADIUS.card};
  background: ${COLOR.panel};
`;
const Pill = styled.label<{ $on: boolean }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 100%;
  min-height: 32px;
  padding: 0 12px;
  border: 1px solid ${({ $on }) => ($on ? COLOR.tintAccentLine : COLOR.lineStrong)};
  border-radius: 999px;
  background: ${({ $on }) => ($on ? COLOR.tintAccentBg : 'transparent')};
  color: ${({ $on }) => ($on ? COLOR.primary : COLOR.text2)};
  font-size: 12px;
  overflow-wrap: anywhere;
  cursor: pointer;
  &:focus-within { outline: 2px solid ${COLOR.primary}; outline-offset: 2px; }
  & > input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: pointer; }
  & em { font-style: normal; color: ${COLOR.muted}; }
`;
const Dot = styled.span<{ $color: string }>`
  color: ${({ $color }) => $color};
`;

export type TogglePill = {
  key: string;
  label: ReactNode;
  count?: number;
  on: boolean;
  /** The dot's color; by default it shows whether the pill is on. */
  dot?: string;
  onSelect: () => void;
};

type TogglePillsProps = { label: string; options: TogglePill[] };

/** Filter pills of which several can be on: native checkboxes, so Tab and Space work. */
export const TogglePills = ({ label, options }: TogglePillsProps) => (
  <Row
    role="group"
    aria-label={label}
  >
    {options.map((o) => (
      <Pill
        key={o.key}
        $on={o.on}
      >
        <input
          type="checkbox"
          checked={o.on}
          onChange={o.onSelect}
        />
        <Dot
          $color={o.dot ?? (o.on ? COLOR.primary : COLOR.muted)}
          aria-hidden="true"
        >●</Dot>
        {o.label}{' '}
        {o.count !== undefined && <em>{o.count}</em>}
      </Pill>
    ))}
  </Row>
);
