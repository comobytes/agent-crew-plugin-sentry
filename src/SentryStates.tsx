import { ButtonGroup } from '@comobytes/agent-crew-ui/ButtonGroup';
import { EmptyState as BaseEmptyState } from '@comobytes/agent-crew-ui/EmptyState';
import { ListSkeleton } from '@comobytes/agent-crew-ui/ListSkeleton';
import styled from 'styled-components';
import { Banner } from '@comobytes/agent-crew-ui/Banner';
import { Button } from '@comobytes/agent-crew-ui/Button';
import { COLOR } from '@comobytes/agent-crew-ui/theme/tokens';
import { timeAgo } from './SentryBits';
import { toFailureKind } from './sentry.view';

const Code = styled.code`
  color: ${COLOR.text};
`;
const Step = styled.span`
  display: block;
  margin-top: 8px;
`;

/** Shown while no Sentry token or organization is set. Settings are saved in Settings → Plugins, not here. */
type SetupStateProps = { reason?: string };

export const SetupState = ({ reason }: SetupStateProps) => (
  <BaseEmptyState
    command="sentry login"
    title="Connect Sentry to see your errors here"
    help={(
      <>
        {reason && <Step>{reason}</Step>}
        <Step>In Settings → Plugins → Sentry, fill in the Sentry base URL and Organization slug.</Step>
        <Step>The auth token needs the <Code>event:read</Code>, <Code>project:read</Code> and <Code>org:read</Code> scopes.</Step>
        <Step>Default project (optional) and Project → repository tell tasks and skills where to run.</Step>
        <Step>The token is stored on this machine and never sent to the browser.</Step>
      </>
    )}
  />
);

export const LoadingRows = () => <ListSkeleton rows={4} />;

const MESSAGES = {
  token: 'Sentry rejected the token (401). Create a new one and save it in Settings → Plugins → Sentry.',
  scope: 'The token is missing a scope.',
  unreachable: 'Sentry cannot be reached.',
  other: 'Sentry could not be read.',
};

type FailureProps = {
  message: string;
  /** When the list on screen was loaded, if there is one. */
  lastLoaded?: number;
  onRetry: () => void;
};

/** The three ways Sentry fails, in words; an unreachable host keeps the last list on screen. */
export const FailureAlert = ({ message, lastLoaded, onRetry }: FailureProps) => {
  const kind = toFailureKind(message);
  return (
    <Banner
      live
      tone="bad"
      title={MESSAGES[kind]}
      actions={<Button
        size="small"
        onClick={onRetry}
               >retry</Button>}
    >
      <div>{message}</div>
      {kind === 'unreachable' && <div>{lastLoaded ? `Showing the last loaded list from ${timeAgo(new Date(lastLoaded).toISOString())}. ` : ''}Check the base URL in Settings → Plugins → Sentry.</div>}
    </Banner>
  );
};

type EmptyProps = {
  /** The slugs picked; none means all projects. */
  projects: string[];
  period: string;
  /** Issues seen in the last 14 days, when known and the period is shorter. */
  seenIn14d?: number;
  onFourteenDays: () => void;
  onAllProjects: () => void;
};

const toProjectsText = (projects: string[]) => (projects.length > 1 ? 'the picked projects' : projects[0] ?? 'any project');

export const EmptyState = ({ projects, period, seenIn14d, onFourteenDays, onAllProjects }: EmptyProps) => (
  <BaseEmptyState
    title={`No unresolved errors in ${toProjectsText(projects)} in the last ${period}`}
    help={seenIn14d && period !== '14d' ? `${seenIn14d} were seen in the last 14 days.` : 'New errors show up here when Sentry reports them.'}
    action={(
      <ButtonGroup>
        {period !== '14d' && <Button
          size="small"
          onClick={onFourteenDays}
                             >show 14d</Button>}
        {!!projects.length && <Button
          size="small"
          onClick={onAllProjects}
                              >all projects</Button>}
      </ButtonGroup>
    )}
  />
);
